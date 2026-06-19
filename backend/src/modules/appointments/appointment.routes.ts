import { Router } from 'express';
import {
  bookAppointment,
  getMyAppointments,
  getAppointment,
  cancelAppointment,
  getDoctorAppointments,
} from './appointment.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';

const router = Router();

router.post('/', authenticate, authorize('PATIENT'), bookAppointment);
router.get('/my', authenticate, getMyAppointments);
router.get('/doctor/:doctorId', authenticate, authorize('DOCTOR', 'ADMIN'), getDoctorAppointments);
router.get('/:id', authenticate, getAppointment);
router.patch('/:id/cancel', authenticate, cancelAppointment);

export default router;
