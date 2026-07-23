import express from 'express';
import {
  markAttendance,
  getAttendance,
  getStudentAttendanceReport
} from '../controllers/attendanceController.js';
import { protect, authorize, checkSystemLock } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(checkSystemLock);

router.post('/mark', authorize('admin', 'manager'), markAttendance);
router.get('/logs', getAttendance);
router.get('/student/:studentId', getStudentAttendanceReport);

export default router;
