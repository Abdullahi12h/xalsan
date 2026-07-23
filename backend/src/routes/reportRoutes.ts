import { Router } from 'express';
import { getDashboardStats, getChartData } from '../controllers/reportController';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';

const router = Router();

router.use(authenticate as any);
router.use(requireTenant as any);

router.get('/stats', getDashboardStats as any);
router.get('/charts', getChartData as any);

export default router;
