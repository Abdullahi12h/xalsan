import express from 'express';
import { login, logout, refresh, register, registerStudent, getMetadata } from '../controllers/authController.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.post('/register', register);
router.post('/register-student', authLimiter, registerStudent);
router.get('/metadata', getMetadata);

export default router;
