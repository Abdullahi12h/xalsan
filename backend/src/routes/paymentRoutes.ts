import { Router } from 'express';
import { getPayments, createPayment, getDebtors } from '../controllers/paymentController';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';

const router = Router();

router.use(authenticate as any);
router.use(requireTenant as any);

router.get('/', getPayments as any);
router.post('/', createPayment as any);
router.get('/debtors', getDebtors as any);

export default router;
