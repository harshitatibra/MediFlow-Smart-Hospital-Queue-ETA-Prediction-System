import { Router } from 'express';
import { getHospitalAnalytics, getDoctorAnalytics } from './analytics.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';

const router = Router();

router.get('/hospital/:hospitalId', authenticate, authorize('ADMIN'), getHospitalAnalytics);
router.get('/doctor/:doctorId', authenticate, authorize('DOCTOR', 'ADMIN'), getDoctorAnalytics);

export default router;
