import express from 'express';
import {
  getDashboardStats,
  
  // Students
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  resetStudentPassword,
  bulkImportStudents,

  // Faculty
  getFaculties,
  createFaculty,
  updateFaculty,
  deleteFaculty,

  // Department
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,

  // Semester
  getSemesters,
  createSemester,
  updateSemester,
  deleteSemester,

  // Course
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,

  // Results
  getResultsAdmin,
  createResult,
  updateResult,
  deleteResult,
  publishResults,
  unpublishResults,
  bulkImportResults,
  bulkAddResults,

  // Grade Config
  getGradeConfig,
  updateGradeConfig,
} from '../controllers/adminController.js';
import { registerStudent } from '../controllers/authController.js';
import { protect, authorize, checkSystemLock } from '../middleware/auth.js';
import { changePassword } from '../controllers/studentController.js';

const router = express.Router();

// All admin routes require authentication and admin or manager role
router.use(protect);
router.use(checkSystemLock);
router.use(authorize('admin', 'manager'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Students CRUD
router.get('/students', getStudents);
router.post('/student', createStudent);
router.post('/register-student', registerStudent);
router.put('/student/:id', updateStudent);
router.delete('/student/:id', deleteStudent);
router.put('/student/:id/reset-password', resetStudentPassword);
router.post('/student/import', bulkImportStudents);

// Faculty CRUD
router.get('/faculties', getFaculties);
router.post('/faculty', createFaculty);
router.put('/faculty/:id', updateFaculty);
router.delete('/faculty/:id', deleteFaculty);

// Department CRUD
router.get('/departments', getDepartments);
router.post('/department', createDepartment);
router.put('/department/:id', updateDepartment);
router.delete('/department/:id', deleteDepartment);

// Semester CRUD
router.get('/semesters', getSemesters);
router.post('/semester', createSemester);
router.put('/semester/:id', updateSemester);
router.delete('/semester/:id', deleteSemester);

// Course CRUD
router.get('/courses', getCourses);
router.post('/course', createCourse);
router.put('/course/:id', updateCourse);
router.delete('/course/:id', deleteCourse);

// Results management
router.get('/results', getResultsAdmin);
router.post('/result', createResult);
router.put('/result/:id', updateResult);
router.delete('/result/:id', deleteResult);
router.post('/results/publish', publishResults);
router.post('/results/unpublish', unpublishResults);
router.post('/results/import', bulkImportResults);
router.post('/results/bulk', bulkAddResults);

// Grade Config
router.get('/grade-config', getGradeConfig);
router.put('/grade-config', updateGradeConfig);

// Profile Settings
router.put('/change-password', changePassword);

export default router;
