import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import systemRoutes from './routes/systemRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';

import Student from './models/Student.js';
import Result from './models/Result.js';
import { calculateGPAForSemester, calculateCGPA } from './services/gpaService.js';

// Resolve directory name in ES Module scope
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Security Middlewares
app.use(helmet({
  crossOriginResourcePolicy: false // Allows loading local images in frontend
}));
app.use(cors({
  origin: 'http://localhost:5173', // Vite client port
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sanitization & Protection
app.use(mongoSanitize());
app.use(xss());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Serve uploaded profile photos statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Apply general API rate limiter
app.use('/api', apiLimiter);

// Register API Routes
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/system', systemRoutes);

// Public verification endpoint for QR code
app.get('/verify-transcript/:studentId', async (req, res) => {
  // Let's redirect to frontend transcript verification page!
  const studentId = req.params.studentId;
  res.redirect(`http://localhost:5173/verify-transcript/${studentId}`);
});

// Public API verification endpoint
app.get('/api/verify-transcript/:studentId', async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const student = await Student.findOne({ studentId })
      .populate('faculty', 'name')
      .populate('department', 'name');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const results = await Result.find({ student: student._id, status: 'Published' })
      .populate('course')
      .populate('semester')
      .sort({ semester: 1 });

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
          faculty: student.faculty ? student.faculty.name : 'N/A',
          department: student.department ? student.department.name : 'N/A',
          program: student.program,
          admissionYear: student.admissionYear,
          graduationYear: student.graduationYear,
          status: student.status
        },
        semesters: semesterBreakdowns,
        cgpa: cgpaData.cgpa,
        totalCreditsEarned: cgpaData.creditsEarned,
        academicStanding: cgpaData.standing,
        dateGenerated: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Root route
app.get('/', (req, res) => {
  res.send('Student Result Portal API is running...');
});

// Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
