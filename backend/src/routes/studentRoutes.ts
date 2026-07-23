import { Router } from 'express';
import { getStudents, createStudent, updateStudent, deleteStudent } from '../controllers/studentController';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';

const router = Router();

router.use(authenticate as any);
router.use(requireTenant as any);

router.get('/', getStudents as any);
router.post('/', createStudent as any);
router.patch('/:id', updateStudent as any);
router.delete('/:id', deleteStudent as any);

export default router;
