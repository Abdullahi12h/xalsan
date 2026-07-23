import { Router } from 'express';
import { getSchools, createSchool, toggleSchoolStatus, getSuperAdminStats } from '../controllers/superAdminController';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticate as any);
router.use(requireRole(['SUPER_ADMIN']) as any);

router.get('/schools', getSchools as any);
router.post('/schools', createSchool as any);
router.patch('/schools/:id/status', toggleSchoolStatus as any);
router.get('/stats', getSuperAdminStats as any);

export default router;
