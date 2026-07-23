import User from '../models/User.js';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Semester from '../models/Semester.js';
import Result from '../models/Result.js';
import Notification from '../models/Notification.js';
import AuditLog from '../models/AuditLog.js';
import GradeConfig from '../models/GradeConfig.js';
import mongoose from 'mongoose';

// Helper to log audit actions
const logAudit = async (userId, action, details, req) => {
  try {
    await AuditLog.create({
      user: userId,
      action,
      details,
      ipAddress: req.ip || req.headers['x-forwarded-for'] || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown'
    });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
};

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
    next(error);
  }
};

// @desc    Get grade configuration
// @route   GET /api/admin/grade-config
export const getGradeConfig = async (req, res, next) => {
  try {
    const config = await GradeConfig.getActiveConfig();
    res.status(200).json({ success: true, data: config });
  } catch (error) {
    next(error);
  }
};

// @desc    Update grade configuration
// @route   PUT /api/admin/grade-config
export const updateGradeConfig = async (req, res, next) => {
  try {
    const { grades, passingMarks } = req.body;

    let config = await GradeConfig.findOne().sort({ createdAt: -1 });
    if (config) {
      config.grades = grades;
      config.passingMarks = passingMarks;
      config.createdBy = req.user._id;
      await config.save();
    } else {
      config = await GradeConfig.create({
        grades,
        passingMarks,
        createdBy: req.user._id,
      });
    }

    await logAudit(req.user._id, 'UPDATE_GRADE_CONFIG', `Updated grade configuration with ${grades.length} grades`, req);

    res.status(200).json({ success: true, data: config });
  } catch (error) {
    next(error);
  }
};

// ==================== DASHBOARD & GENERAL STATS ====================
export const getDashboardStats = async (req, res, next) => {
  try {
    const totalStudents = await Student.countDocuments();
    const publishedResults = await Result.countDocuments({ status: 'Published' });
    const pendingResults = await Result.countDocuments({ status: 'Pending' });
    const totalFaculties = await Faculty.countDocuments();
    const totalDepartments = await Department.countDocuments();
    const totalCourses = await Course.countDocuments();

    // Chart Data 1: GPA Distribution
    const gpaDistribution = await Result.aggregate([
      { $match: { status: 'Published' } },
      { $group: { _id: '$grade', count: { $sum: 1 } } }
    ]);

    // Chart Data 2: Student Status Stats
    const studentStatusStats = await Student.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Chart Data 3: Results publication ratio
    const resultStats = {
      published: publishedResults,
      pending: pendingResults
    };

    // Chart Data 4: Semester Wise average marks/GPA
    const semesterStats = await Result.aggregate([
      { $match: { status: 'Published' } },
      {
        $group: {
          _id: '$semester',
          avgMarks: { $avg: '$marks' }
        }
      },
      {
        $lookup: {
          from: 'semesters',
          localField: '_id',
          foreignField: '_id',
          as: 'semDetails'
        }
      },
      { $unwind: '$semDetails' },
      {
        $project: {
          semesterName: '$semDetails.name',
          academicYear: '$semDetails.academicYear',
          avgMarks: { $round: ['$avgMarks', 2] }
        }
      }
    ]);

    // Recent Actions Logs
    const recentLogs = await AuditLog.find()
      .populate('user', 'email role')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        cards: {
          totalStudents,
          publishedResults,
          pendingResults,
          totalFaculties,
          totalDepartments,
          totalCourses
        },
        charts: {
          gpaDistribution,
          studentStatusStats,
          resultStats,
          semesterStats
        },
        recentLogs
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==================== STUDENTS MANAGEMENT ====================
export const getStudents = async (req, res, next) => {
  try {
    const { search, faculty, department, status, page = 1, limit = 10 } = req.query;
    const query = {};

    if (faculty) query.faculty = faculty;
    if (department) query.department = department;
    if (status) query.status = status;

    if (search) {
      query.$or = [
        { studentId: { $regex: search, $options: 'i' } },
        { regNumber: { $regex: search, $options: 'i' } },
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const count = await Student.countDocuments(query);
    const students = await Student.find(query)
      .populate('faculty', 'name')
      .populate('department', 'name')
      .populate('user', 'isActive')
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .sort({ studentId: 1 });

    res.status(200).json({
      success: true,
      count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      data: students
    });
  } catch (error) {
    next(error);
  }
};

export const createStudent = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const {
      studentId, regNumber, fullName, gender, dob, email, phone,
      faculty, department, program, admissionYear, graduationYear,
      address, emergencyContact, password, username, tuitionFee
    } = req.body;

    // Check if user credentials already exist
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { studentId }, { username: username?.toLowerCase() }]
    }).session(session);

    if (existingUser) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ success: false, message: 'User with this Email, Username, or Student ID already exists' });
    }

    // 1. Create User Credential
    const newUser = new User({
      email: email.toLowerCase(),
      username: username || studentId.toLowerCase(),
      studentId,
      password: password || 'Student@123',
      role: 'student'
    });
    await newUser.save({ session });

    // 2. Create Student Profile
    const initialFee = parseFloat(tuitionFee) || 0;
    const newStudent = new Student({
      user: newUser._id,
      studentId,
      regNumber,
      fullName,
      gender,
      dob,
      email: email.toLowerCase(),
      phone,
      faculty,
      department,
      program,
      admissionYear,
      graduationYear,
      address,
      emergencyContact,
      tuitionFee: initialFee,
      paidAmount: 0,
      balance: initialFee
    });
    await newStudent.save({ session });

    await logAudit(req.user._id, 'CREATE_STUDENT', `Created student: ${fullName} (${studentId})`, req);
    
    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ success: true, data: newStudent });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const updatedData = req.body;
    if (updatedData.tuitionFee !== undefined) {
      student.tuitionFee = parseFloat(updatedData.tuitionFee) || 0;
      student.balance = Math.max(0, student.tuitionFee - (student.paidAmount || 0));
    }
    
    // Update profile
    Object.assign(student, updatedData);
    await student.save();

    // If status is changed to Suspended/Inactive, toggle isActive in User schema
    if (updatedData.status) {
      const user = await User.findById(student.user);
      if (user) {
        user.isActive = updatedData.status === 'Active';
        await user.save();
      }
    }

    await logAudit(req.user._id, 'UPDATE_STUDENT', `Updated student profile: ${student.fullName} (${student.studentId})`, req);
    await createNotification(student.user, 'Profile Updated', 'Your profile details have been updated by administration.', 'General');

    res.status(200).json({ success: true, data: student });
  } catch (error) {
    next(error);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // 1. Delete associated results
    await Result.deleteMany({ student: student._id });

    // 2. Delete User credentials
    await User.findByIdAndDelete(student.user);

    // 3. Delete Student profile
    await Student.findByIdAndDelete(id);

    res.status(200).json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const resetStudentPassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const user = await User.findById(student.user);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Student credentials not found' });
    }

    user.password = password || 'Student@123';
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    await user.save();

    await logAudit(req.user._id, 'RESET_PASSWORD', `Reset password for student: ${student.fullName}`, req);
    await createNotification(user._id, 'Password Reset', 'Your password has been reset to default by administration. Please change it immediately.', 'Security');

    res.status(200).json({ success: true, message: 'Student password reset successfully' });
  } catch (error) {
    next(error);
  }
};

export const bulkImportStudents = async (req, res, next) => {
  try {
    const { studentsList } = req.body; // Array of student objects from frontend xlsx parsing
    
    if (!Array.isArray(studentsList) || studentsList.length === 0) {
      return res.status(400).json({ success: false, message: 'No student data provided' });
    }

    let successCount = 0;
    let failCount = 0;

    for (const s of studentsList) {
      try {
        const existing = await User.findOne({ $or: [{ email: s.email }, { studentId: s.studentId }] });
        if (existing) {
          failCount++;
          continue;
        }

        // Find or fallback Faculty & Department IDs
        const facultyObj = await Faculty.findOne({ name: s.faculty });
        const deptObj = await Department.findOne({ name: s.department });

        if (!facultyObj || !deptObj) {
          failCount++;
          continue;
        }

        const newUser = new User({
          email: s.email.toLowerCase(),
          username: s.username || s.studentId.toLowerCase(),
          studentId: s.studentId,
          password: s.password || 'Student@123',
          role: 'student'
        });
        await newUser.save();

        const newStudent = new Student({
          user: newUser._id,
          studentId: s.studentId,
          regNumber: s.regNumber,
          fullName: s.fullName,
          gender: s.gender,
          dob: new Date(s.dob),
          email: s.email.toLowerCase(),
          phone: s.phone,
          faculty: facultyObj._id,
          department: deptObj._id,
          program: s.program,
          admissionYear: parseInt(s.admissionYear),
          address: s.address,
          emergencyContact: {
            name: s.emergencyContactName || 'Parent',
            relationship: s.emergencyContactRelationship || 'Guardian',
            phone: s.emergencyContactPhone || s.phone
          }
        });
        await newStudent.save();
        successCount++;
      } catch (err) {
        failCount++;
      }
    }

    await logAudit(req.user._id, 'BULK_IMPORT_STUDENTS', `Bulk imported ${successCount} students. Fails: ${failCount}`, req);

    res.status(200).json({
      success: true,
      message: `Bulk import completed. Successfully imported: ${successCount}. Failed/Duplicates: ${failCount}`
    });
  } catch (error) {
    next(error);
  }
};


// ==================== FACULTY CRUD ====================
export const getFaculties = async (req, res, next) => {
  try {
    const faculties = await Faculty.find().sort({ name: 1 });
    res.status(200).json({ success: true, data: faculties });
  } catch (error) {
    next(error);
  }
};

export const createFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.create(req.body);
    await logAudit(req.user._id, 'CREATE_FACULTY', `Created faculty: ${faculty.name}`, req);
    res.status(201).json({ success: true, data: faculty });
  } catch (error) {
    next(error);
  }
};

export const updateFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
    await logAudit(req.user._id, 'UPDATE_FACULTY', `Updated faculty: ${faculty.name}`, req);
    res.status(200).json({ success: true, data: faculty });
  } catch (error) {
    next(error);
  }
};

export const deleteFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
    
    // Delete linked departments first
    await Department.deleteMany({ faculty: faculty._id });

    await Faculty.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Faculty deleted successfully' });
  } catch (error) {
    next(error);
  }
};


// ==================== DEPARTMENTS CRUD ====================
export const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().populate('faculty', 'name').sort({ name: 1 });
    res.status(200).json({ success: true, data: departments });
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const department = await Department.create(req.body);
    await logAudit(req.user._id, 'CREATE_DEPARTMENT', `Created department: ${department.name}`, req);
    res.status(201).json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!department) return res.status(404).json({ success: false, message: 'Department not found' });
    await logAudit(req.user._id, 'UPDATE_DEPARTMENT', `Updated department: ${department.name}`, req);
    res.status(200).json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
};

export const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) return res.status(404).json({ success: false, message: 'Department not found' });
    
    // Check if courses are linked
    const linkedCourses = await Course.findOne({ department: department._id });
    if (linkedCourses) {
      return res.status(400).json({ success: false, message: 'Cannot delete department. It has linked courses.' });
    }

    await Department.findByIdAndDelete(req.params.id);
    await logAudit(req.user._id, 'DELETE_DEPARTMENT', `Deleted department: ${department.name}`, req);
    res.status(200).json({ success: true, message: 'Department deleted successfully' });
  } catch (error) {
    next(error);
  }
};


// ==================== SEMESTER CRUD ====================
export const getSemesters = async (req, res, next) => {
  try {
    const semesters = await Semester.find().sort({ startDate: -1 });
    res.status(200).json({ success: true, data: semesters });
  } catch (error) {
    next(error);
  }
};

export const createSemester = async (req, res, next) => {
  try {
    const semester = await Semester.create(req.body);
    await logAudit(req.user._id, 'CREATE_SEMESTER', `Created semester: ${semester.name}`, req);
    res.status(201).json({ success: true, data: semester });
  } catch (error) {
    next(error);
  }
};

export const updateSemester = async (req, res, next) => {
  try {
    const semester = await Semester.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!semester) return res.status(404).json({ success: false, message: 'Semester not found' });
    await logAudit(req.user._id, 'UPDATE_SEMESTER', `Updated semester: ${semester.name}`, req);
    res.status(200).json({ success: true, data: semester });
  } catch (error) {
    next(error);
  }
};

export const deleteSemester = async (req, res, next) => {
  try {
    const semester = await Semester.findById(req.params.id);
    if (!semester) return res.status(404).json({ success: false, message: 'Semester not found' });
    
    // Check if results are linked
    const linkedResults = await Result.findOne({ semester: semester._id });
    if (linkedResults) {
      return res.status(400).json({ success: false, message: 'Cannot delete semester. It has associated results.' });
    }

    await Semester.findByIdAndDelete(req.params.id);
    await logAudit(req.user._id, 'DELETE_SEMESTER', `Deleted semester: ${semester.name}`, req);
    res.status(200).json({ success: true, message: 'Semester deleted successfully' });
  } catch (error) {
    next(error);
  }
};


// ==================== COURSE CRUD ====================
export const getCourses = async (req, res, next) => {
  try {
    const courses = await Course.find()
      .populate('faculty', 'name')
      .populate('department', 'name')
      .populate('semester', 'name')
      .sort({ code: 1 });
    res.status(200).json({ success: true, data: courses });
  } catch (error) {
    next(error);
  }
};

export const createCourse = async (req, res, next) => {
  try {
    let { code, name, creditHours, semester, department, faculty, lecturer, status } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ success: false, message: 'Fadlan gal magaca maadada' });
    }

    // Auto-generate code from name
    if (!code || code.trim() === '') {
      const initials = name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase();
      const count = await Course.countDocuments();
      code = initials + String(count + 1).padStart(3, '0');
    }

    // Auto-fill defaults
    if (!creditHours) creditHours = 3;
    if (!status) status = 'Active';

    // Auto-pick active semester if not provided
    if (!semester) {
      const activeSem = await Semester.findOne({ isActive: true }).sort({ createdAt: -1 });
      if (activeSem) semester = activeSem._id;
    }

    // Auto-pick first faculty/department if not provided
    if (!faculty) {
      const firstFac = await Faculty.findOne();
      if (firstFac) faculty = firstFac._id;
    }
    if (!department) {
      const firstDept = await Department.findOne();
      if (firstDept) department = firstDept._id;
    }

    const course = await Course.create({ code, name, creditHours, semester, department, faculty, lecturer, status });
    await logAudit(req.user._id, 'CREATE_COURSE', `Created course: ${course.code}`, req);
    res.status(201).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

export const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    await logAudit(req.user._id, 'UPDATE_COURSE', `Updated course: ${course.code}`, req);
    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

export const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    
    // Check if results are linked
    const linkedResults = await Result.findOne({ course: course._id });
    if (linkedResults) {
      return res.status(400).json({ success: false, message: 'Cannot delete course. It has associated results.' });
    }

    await Course.findByIdAndDelete(req.params.id);
    await logAudit(req.user._id, 'DELETE_COURSE', `Deleted course: ${course.code}`, req);
    res.status(200).json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    next(error);
  }
};


// ==================== RESULTS MANAGEMENT ====================
export const getResultsAdmin = async (req, res, next) => {
  try {
    const { search, semester, course, status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (semester) query.semester = semester;
    if (course) query.course = course;
    if (status) query.status = status;

    if (search) {
      // Find students matching the search to get results
      const matchingStudents = await Student.find({
        $or: [
          { studentId: { $regex: search, $options: 'i' } },
          { regNumber: { $regex: search, $options: 'i' } },
          { fullName: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      query.student = { $in: matchingStudents.map(s => s._id) };
    }

    const count = await Result.countDocuments(query);
    const results = await Result.find(query)
      .populate('student', 'fullName studentId regNumber')
      .populate('semester', 'name academicYear')
      .populate('course', 'code name creditHours')
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      data: results
    });
  } catch (error) {
    next(error);
  }
};

export const createResult = async (req, res, next) => {
  try {
    const { student, semester, course, marks } = req.body;
    
    // Check if result already exists for the combination
    const existing = await Result.findOne({ student, semester, course });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Result already exists for this student, course, and semester' });
    }

    const adminUser = await User.findById(req.user._id);
    const result = new Result({
      student,
      semester,
      course,
      marks,
      approvedBy: adminUser.email
    });
    await result.save();

    await logAudit(req.user._id, 'CREATE_RESULT', `Added result for student ${student} in course ${course}: ${marks} marks`, req);

    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const updateResult = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { marks } = req.body;

    const result = await Result.findById(id);
    if (!result) return res.status(404).json({ success: false, message: 'Result not found' });

    result.marks = marks;
    // Pre-save hook automatically updates grade, grade points, remark
    await result.save();

    await logAudit(req.user._id, 'UPDATE_RESULT', `Updated result ID ${id} to marks ${marks}`, req);

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const deleteResult = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await Result.findById(id);
    if (!result) return res.status(404).json({ success: false, message: 'Result not found' });

    await Result.findByIdAndDelete(id);
    await logAudit(req.user._id, 'DELETE_RESULT', `Deleted result ID ${id}`, req);

    res.status(200).json({ success: true, message: 'Result deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const publishResults = async (req, res, next) => {
  try {
    const { semester, course } = req.body;
    const query = { status: 'Pending' };

    if (semester) query.semester = semester;
    if (course) query.course = course;

    const results = await Result.find(query).populate('student course semester');
    if (results.length === 0) {
      return res.status(200).json({ success: true, message: 'No pending results found to publish.' });
    }

    const resultIds = results.map(r => r._id);
    await Result.updateMany(
      { _id: { $in: resultIds } },
      { status: 'Published', publishedDate: new Date() }
    );

    // Notify students
    const adminUser = await User.findById(req.user._id);
    for (const result of results) {
      if (result.student && result.student.user) {
        await createNotification(
          result.student.user,
          'Results Published',
          `Your results for ${result.course.code} - ${result.course.name} (${result.semester.name}) have been published.`,
          'Result'
        );
      }
    }

    await logAudit(req.user._id, 'PUBLISH_RESULTS', `Published ${results.length} results.`, req);

    res.status(200).json({ success: true, message: `Successfully published ${results.length} results.` });
  } catch (error) {
    next(error);
  }
};

export const unpublishResults = async (req, res, next) => {
  try {
    const { semester, course } = req.body;
    const query = { status: 'Published' };

    if (semester) query.semester = semester;
    if (course) query.course = course;

    const results = await Result.find(query);
    if (results.length === 0) {
      return res.status(200).json({ success: true, message: 'No published results found to unpublish.' });
    }

    const resultIds = results.map(r => r._id);
    await Result.updateMany(
      { _id: { $in: resultIds } },
      { status: 'Pending', publishedDate: null }
    );

    await logAudit(req.user._id, 'UNPUBLISH_RESULTS', `Unpublished ${results.length} results.`, req);

    res.status(200).json({ success: true, message: `Successfully unpublished ${results.length} results.` });
  } catch (error) {
    next(error);
  }
};

export const bulkImportResults = async (req, res, next) => {
  try {
    const { resultsList } = req.body; // Array of { studentId, courseCode, semesterName, academicYear, marks }
    
    if (!Array.isArray(resultsList) || resultsList.length === 0) {
      return res.status(400).json({ success: false, message: 'No result data provided' });
    }

    let successCount = 0;
    let failCount = 0;
    const adminUser = await User.findById(req.user._id);

    for (const r of resultsList) {
      try {
        const studentObj = await Student.findOne({ studentId: r.studentId });
        const courseObj = await Course.findOne({ code: r.courseCode.toUpperCase() });
        const semesterObj = await Semester.findOne({ name: r.semesterName, academicYear: r.academicYear });

        if (!studentObj || !courseObj || !semesterObj) {
          failCount++;
          continue;
        }

        // Upsert result (Update if exists, Insert if doesn't)
        const filter = { student: studentObj._id, semester: semesterObj._id, course: courseObj._id };
        const update = {
          marks: parseFloat(r.marks),
          approvedBy: adminUser.email,
          status: 'Pending' // Import default is pending, needs publish
        };

        // Note: mongoose findOneAndUpdate does not run 'save' pre-hooks unless runValidators is true AND we specifically trigger it,
        // or we use standard find & save. Let's do find & save for pre-save hook support!
        let resultInstance = await Result.findOne(filter);
        if (resultInstance) {
          resultInstance.marks = parseFloat(r.marks);
        } else {
          resultInstance = new Result({
            ...filter,
            marks: parseFloat(r.marks),
            approvedBy: adminUser.email
          });
        }
        await resultInstance.save();
        successCount++;
      } catch (err) {
        failCount++;
      }
    }

    await logAudit(req.user._id, 'BULK_IMPORT_RESULTS', `Bulk imported ${successCount} marks. Fails: ${failCount}`, req);

    res.status(200).json({
      success: true,
      message: `Marks import completed. Imported: ${successCount}. Failed: ${failCount}`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk add results for all students in a course/semester
// @route   POST /admin/results/bulk
export const bulkAddResults = async (req, res, next) => {
  try {
    const { semester, course, results } = req.body;

    if (!semester || !course || !Array.isArray(results) || results.length === 0) {
      return res.status(400).json({ success: false, message: 'Fadlan buuxi dhammaan meelaha loo baahan yahay' });
    }

    let successCount = 0;
    let updatedCount = 0;
    let failCount = 0;
    const adminUser = await User.findById(req.user._id);

    for (const r of results) {
      try {
        if (!r.student || r.marks === undefined || r.marks === null || r.marks === '') continue;

        const filter = { student: r.student, semester, course };
        let resultInstance = await Result.findOne(filter);

        if (resultInstance) {
          resultInstance.marks = parseFloat(r.marks);
          await resultInstance.save();
          updatedCount++;
        } else {
          resultInstance = new Result({
            student: r.student,
            semester,
            course,
            marks: parseFloat(r.marks),
            approvedBy: adminUser?.email || 'admin',
          });
          await resultInstance.save();
          successCount++;
        }
      } catch {
        failCount++;
      }
    }

    await logAudit(req.user._id, 'BULK_ADD_RESULTS', `Added: ${successCount}, Updated: ${updatedCount}, Failed: ${failCount}`, req);

    res.status(200).json({
      success: true,
      message: `Ku daridda dhibcaha: ${successCount} cusub, ${updatedCount} la cusbooneysiiyay, ${failCount} fashilantay`,
      added: successCount,
      updated: updatedCount,
      failed: failCount,
    });
  } catch (error) {
    next(error);
  }
};
