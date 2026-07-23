import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';

const router = Router();

router.use(authenticate as any);
router.use(requireTenant as any);

router.get('/', getSettings as any);
router.patch('/', updateSettings as any);

export default router;
