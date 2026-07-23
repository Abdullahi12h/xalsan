import { Router } from 'express';
import { getAttendance, saveAttendance, getAttendanceReport } from '../controllers/attendanceController';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';

const router = Router();

router.use(authenticate as any);
router.use(requireTenant as any);

router.get('/', getAttendance as any);
router.post('/', saveAttendance as any);
router.get('/report', getAttendanceReport as any);

export default router;
