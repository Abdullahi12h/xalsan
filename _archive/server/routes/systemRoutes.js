import express from 'express';
import { getSystemStatus, toggleSystemLock } from '../controllers/systemController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public endpoint to check system lock status
router.get('/status', getSystemStatus);

// Protected toggle route - ONLY Manager can lock/unlock system
router.post('/toggle-lock', protect, authorize('manager'), toggleSystemLock);

export default router;
