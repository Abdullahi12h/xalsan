import express from 'express';
import {
  getProfile,
  getResults,
  getGPASummary,
  getCGPASummary,
  getTranscript,
  changePassword,
  uploadProfilePhoto,
  getNotifications,
  markNotificationsRead
} from '../controllers/studentController.js';
import { protect, authorize, checkSystemLock } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = express.Router();

// All student routes require authentication and student role
router.use(protect);
router.use(checkSystemLock);
router.use(authorize('student'));

router.get('/profile', getProfile);
router.get('/results', getResults);
router.get('/gpa', getGPASummary);
router.get('/cgpa', getCGPASummary);
router.get('/transcript', getTranscript);
router.put('/change-password', changePassword);
router.post('/upload-photo', uploadImage.single('photo'), uploadProfilePhoto);
router.get('/notifications', getNotifications);
router.put('/notifications/read', markNotificationsRead);

export default router;
