import User from '../models/User.js';
import Student from '../models/Student.js';
import Admin from '../models/Admin.js';
import AuditLog from '../models/AuditLog.js';
import Faculty from '../models/Faculty.js';
import Department from '../models/Department.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';
import jwt from 'jsonwebtoken';

// Log admin action helper
const logAction = async (userId, action, details, req) => {
  try {
    await AuditLog.create({
      user: userId,
      action,
      details,
      ipAddress: req.ip || req.headers['x-forwarded-for'] || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown'
    });
  } catch (error) {
    console.error('Audit logging failed:', error.message);
  }
};

export const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both username and password' });
    }

    // Find user by username
    const user = await User.findOne({ username: username.toLowerCase() });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact Admin.' });
    }

    // Check if account is currently locked
    if (user.isLocked()) {
      const remainingTime = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
      return res.status(423).json({
        success: false,
        message: `Account is temporarily locked. Please try again in ${remainingTime} minute(s).`
      });
    }

    // Verify password (with case fallback for user convenience)
    let isMatch = await user.comparePassword(password);
    if (!isMatch && password) {
      const altPassword1 = password.charAt(0).toUpperCase() + password.slice(1);
      const altPassword2 = password.toLowerCase();
      isMatch = (await user.comparePassword(altPassword1)) || (await user.comparePassword(altPassword2));
    }

    if (!isMatch) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();
        return res.status(423).json({
          success: false,
          message: 'Too many failed attempts. Account locked for 15 minutes.'
        });
      }
      await user.save();
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    // Password correct, reset locks
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();

    // Retrieve profile
    let profile = null;
    if (user.role === 'admin' || user.role === 'manager') {
      profile = await Admin.findOne({ user: user._id });
    } else if (user.role === 'student') {
      profile = await Student.findOne({ user: user._id })
        .populate('faculty', 'name')
        .populate('department', 'name');
    }

    await logAction(user._id, 'LOGIN', `${user.role} logged in successfully`, req);

    res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        studentId: user.studentId,
        role: user.role,
        profile
      }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token required' });
    }

    const user = await User.findOne({ refreshToken });
    if (user) {
      await logAction(user._id, 'LOGOUT', 'User successfully logged out', req);
      user.refreshToken = undefined;
      await user.save();
    }

    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token is required' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'student_result_portal_refresh_token_secret_key_2026_xyz');
    const user = await User.findOne({ _id: decoded.id, refreshToken });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account deactivated' });
    }

    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    user.refreshToken = newRefreshToken;
    await user.save();

    res.status(200).json({
      success: true,
      accessToken,
      refreshToken: newRefreshToken
    });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Token refresh failed or expired' });
  }
};

export const register = async (req, res, next) => {
  try {
    const {
      role,
      email,
      username,
      studentId,
      regNumber,
      fullName,
      password,
      gender,
      dob,
      phone,
      facultyId,
      departmentId,
      program,
      admissionYear,
      emergencyContactName,
      emergencyContactRelationship,
      emergencyContactPhone
    } = req.body;

    const userRole = role === 'admin' ? 'admin' : 'student';

    if (userRole === 'admin') {
      if (!email || !username || !fullName || !password) {
        return res.status(400).json({ success: false, message: 'Username, Full Name, Email, and Password are required' });
      }

      const existingUser = await User.findOne({
        $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }]
      });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'User with this Email or Username already exists' });
      }

      const user = new User({
        email,
        username,
        password,
        role: 'admin'
      });
      await user.save();

      const admin = new Admin({
        user: user._id,
        fullName,
        email,
        phone: phone || ''
      });
      await admin.save();

      return res.status(201).json({
        success: true,
        message: 'Admin registration completed successfully. You can now login!'
      });
    }

    if (!email || !username || !studentId || !regNumber || !fullName || !password || !gender || !dob || !phone || !facultyId || !departmentId || !program || !admissionYear || !emergencyContactName || !emergencyContactRelationship || !emergencyContactPhone) {
      return res.status(400).json({ success: false, message: 'All student registration fields are required' });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: username.toLowerCase() },
        { studentId }
      ]
    });

    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this Email, Username, or Student ID already exists' });
    }

    const existingStudent = await Student.findOne({
      $or: [
        { studentId },
        { regNumber }
      ]
    });

    if (existingStudent) {
      return res.status(400).json({ success: false, message: 'Student profile with this Student ID or Registration Number already exists' });
    }

    const user = new User({
      email,
      username,
      studentId,
      password,
      role: 'student'
    });
    await user.save();

    const student = new Student({
      user: user._id,
      studentId,
      regNumber,
      fullName,
      gender,
      dob: new Date(dob),
      email,
      phone,
      faculty: facultyId,
      department: departmentId,
      program,
      admissionYear: Number(admissionYear),
      emergencyContact: {
        name: emergencyContactName,
        relationship: emergencyContactRelationship,
        phone: emergencyContactPhone
      }
    });
    await student.save();

    res.status(201).json({
      success: true,
      message: 'Student registration completed successfully. You can now login!'
    });
  } catch (error) {
    next(error);
  }
};

export const registerStudent = async (req, res, next) => {
  try {
    const { fullName, parentName, parentPhone, departmentId, facultyId, tuitionFee } = req.body;

    if (!fullName || !parentName || !parentPhone) {
      return res.status(400).json({ success: false, message: 'Full name, parent name, and parent phone are required.' });
    }

    // Auto-generate student ID: STU + padded sequential number
    const lastStudent = await Student.findOne({}).sort({ createdAt: -1 }).lean();
    let nextNum = 1;
    if (lastStudent && lastStudent.studentId) {
      const match = lastStudent.studentId.match(/STU(\d+)/);
      if (match) nextNum = parseInt(match[1], 10) + 1;
    }
    const studentId = String(nextNum).padStart(4, '0');
    const regNumber = `REG${String(nextNum).padStart(4, '0')}`;
    const username = fullName.trim().toLowerCase().split(/\s+/)[0];
    const defaultPassword = studentId;

    // Check uniqueness
    const existingUser = await User.findOne({ $or: [{ username }, { studentId }] });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Generated credentials conflict. Please try again.' });
    }

    const user = new User({
      username,
      studentId,
      password: defaultPassword,
      role: 'student'
    });
    await user.save();

    const initialFee = parseFloat(tuitionFee) || 0;

    const student = new Student({
      user: user._id,
      studentId,
      regNumber,
      fullName: fullName.trim(),
      phone: parentPhone,
      faculty: facultyId || undefined,
      department: departmentId || undefined,
      program: 'General',
      admissionYear: new Date().getFullYear(),
      emergencyContact: { name: parentName, relationship: 'Parent', phone: parentPhone },
      tuitionFee: initialFee,
      paidAmount: 0,
      balance: initialFee
    });
    await student.save();

    res.status(201).json({
      success: true,
      message: 'Student registered successfully!',
      data: { studentId, username, password: defaultPassword, regNumber }
    });
  } catch (error) {
    next(error);
  }
};

export const getMetadata = async (req, res, next) => {
  try {
    const faculties = await Faculty.find({}, 'name');
    const departments = await Department.find({}, 'name faculty');
    res.status(200).json({
      success: true,
      faculties,
      departments
    });
  } catch (error) {
    next(error);
  }
};
