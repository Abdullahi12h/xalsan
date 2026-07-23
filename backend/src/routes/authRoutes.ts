import { Router } from 'express';
import { login, refreshToken, me } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/login', login);
router.post('/refresh', refreshToken);
router.get('/me', authenticate as any, me as any);

export default router;
