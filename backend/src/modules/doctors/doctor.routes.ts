import { Router } from 'express';
import { getDoctors, getDoctor, createDoctor, updateDoctor, getDoctorsByHospital, searchDoctors, updateAvailability, deleteDoctor } from './doctor.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';

const router = Router();

router.get('/', getDoctors);
router.get('/search', searchDoctors);
router.get('/hospital/:hospitalId', getDoctorsByHospital);
router.get('/:id', getDoctor);
router.post('/', authenticate, authorize('ADMIN'), createDoctor);
router.put('/:id', authenticate, authorize('ADMIN', 'DOCTOR'), updateDoctor);
router.patch('/:id/availability', authenticate, authorize('DOCTOR', 'ADMIN'), updateAvailability);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteDoctor);

export default router;
