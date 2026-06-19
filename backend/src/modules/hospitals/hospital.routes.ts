import { Router } from 'express';
import { getHospitals, getHospital, createHospital, updateHospital, searchHospitals } from './hospital.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';

const router = Router();

router.get('/', getHospitals);
router.get('/search', searchHospitals);
router.get('/:id', getHospital);
router.post('/', authenticate, authorize('ADMIN'), createHospital);
router.put('/:id', authenticate, authorize('ADMIN'), updateHospital);

export default router;
