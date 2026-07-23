import Student from '../models/Student.js';
import User from '../models/User.js';
import Result from '../models/Result.js';
import Semester from '../models/Semester.js';
import Notification from '../models/Notification.js';
import { calculateGPAForSemester, calculateCGPA } from '../services/gpaService.js';
import fs from 'fs';
import path from 'path';

// Helper to create notifications
const createNotification = async (recipientId, title, message, type) => {
  try {
    await Notification.create({
      recipient: recipientId,
      title,
      message,
      type
    });
  } catch (error) {
    console.error('Notification creation failed:', error.message);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate('faculty', 'name')
      .populate('department', 'name');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    res.status(200).json({ success: true, data: student });
  } catch (error) {
    next(error);
  }
};

export const getResults = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Students can only see published results
    const results = await Result.find({ student: student._id, status: 'Published' })
      .populate({
        path: 'course',
        select: 'code name creditHours lecturer'
      })
      .populate({
        path: 'semester',
        select: 'name academicYear isCurrent'
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: results.length, data: results });
  } catch (error) {
    next(error);
  }
};

export const getGPASummary = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const results = await Result.find({ student: student._id, status: 'Published' })
      .populate('course');

    // Group results by semester
    const semesterMap = {};
    results.forEach(res => {
      const semId = res.semester.toString();
      if (!semesterMap[semId]) {
        semesterMap[semId] = [];
      }
      semesterMap[semId].push(res);
    });

    const semesters = await Semester.find({ _id: { $in: Object.keys(semesterMap) } });

    const gpaHistory = semesters.map(sem => {
      const semResults = semesterMap[sem._id.toString()];
      const { sgpa, creditsEarned, totalCredits } = calculateGPAForSemester(semResults);
      return {
        semesterId: sem._id,
        semesterName: sem.name,
        academicYear: sem.academicYear,
        sgpa,
        creditsEarned,
        totalCredits
      };
    }).sort((a, b) => a.semesterName.localeCompare(b.semesterName)); // Sort chronologically or by name

    res.status(200).json({ success: true, data: gpaHistory });
  } catch (error) {
    next(error);
  }
};

export const getCGPASummary = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const results = await Result.find({ student: student._id, status: 'Published' })
      .populate('course');

    const cgpaData = calculateCGPA(results);

    res.status(200).json({ success: true, data: cgpaData });
  } catch (error) {
    next(error);
  }
};

export const getTranscript = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate('faculty', 'name')
      .populate('department', 'name');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const results = await Result.find({ student: student._id, status: 'Published' })
      .populate('course')
      .populate('semester')
      .sort({ semester: 1 }); // Sort by semester to show historical order

    // Group results by semester
    const semestersResults = {};
    results.forEach(res => {
      const semId = res.semester._id.toString();
      if (!semestersResults[semId]) {
        semestersResults[semId] = {
          semester: res.semester,
          courses: []
        };
      }
      semestersResults[semId].courses.push(res);
    });

    const semesterBreakdowns = Object.values(semestersResults).map(group => {
      const { sgpa, creditsEarned, totalCredits } = calculateGPAForSemester(group.courses);
      return {
        semester: group.semester,
        courses: group.courses.map(c => ({
          code: c.course.code,
          name: c.course.name,
          creditHours: c.course.creditHours,
          marks: c.marks,
          grade: c.grade,
          gradePoint: c.gradePoint,
          remark: c.remark
        })),
        sgpa,
        creditsEarned,
        totalCredits
      };
    });

    const cgpaData = calculateCGPA(results);

    // Provide QR code payload: a unique link to verify transcript online
    const qrVerificationUrl = `${req.protocol}://${req.get('host')}/verify-transcript/${student.studentId}`;

    res.status(200).json({
      success: true,
      data: {
        student: {
          fullName: student.fullName,
          studentId: student.studentId,
          regNumber: student.regNumber,
          gender: student.gender,
          dob: student.dob,
          email: student.email,
          faculty: student.faculty.name,
          department: student.department.name,
          program: student.program,
          admissionYear: student.admissionYear,
          graduationYear: student.graduationYear,
          status: student.status
        },
        semesters: semesterBreakdowns,
        cgpa: cgpaData.cgpa,
        totalCreditsEarned: cgpaData.creditsEarned,
        academicStanding: cgpaData.standing,
        qrUrl: qrVerificationUrl,
        dateGenerated: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide old and new passwords' });
    }

    const user = await User.findById(req.user._id);

    // Verify old password
    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    await createNotification(user._id, 'Password Changed', 'Your account password has been successfully updated.', 'Security');

    res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image file' });
    }

    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Delete old photo if it exists
    if (student.profilePhoto) {
      const oldPath = path.join('uploads', path.basename(student.profilePhoto));
      if (fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath);
        } catch (e) {
          console.error('Failed to delete old image:', e.message);
        }
      }
    }

    // Store relative path URL
    const relativePath = `/uploads/${req.file.filename}`;
    student.profilePhoto = relativePath;
    await student.save();

    await createNotification(req.user._id, 'Profile Photo Updated', 'Your profile picture has been updated.', 'General');

    res.status(200).json({
      success: true,
      message: 'Profile photo updated successfully',
      photoUrl: relativePath
    });
  } catch (error) {
    next(error);
  }
};

export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.status(200).json({ success: true, data: notifications });
  } catch (error) {
    next(error);
  }
};

export const markNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    res.status(200).json({ success: true, message: 'Notifications marked as read' });
  } catch (error) {
    next(error);
  }
};
