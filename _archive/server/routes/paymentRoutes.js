import express from 'express';
import {
  recordPayment,
  updateStudentTuitionFee,
  getPaymentsSummary,
  getStudentPayments
} from '../controllers/paymentController.js';
import { protect, authorize, checkSystemLock } from '../middleware/auth.js';

const router = express.Router();

// Apply auth protection to all payment routes
router.use(protect);
router.use(checkSystemLock);

router.get('/summary', getPaymentsSummary);
router.post('/record', authorize('admin', 'manager'), recordPayment);
router.put('/tuition-fee/:id', authorize('admin', 'manager'), updateStudentTuitionFee);
router.get('/student/:studentId', getStudentPayments);

export default router;
