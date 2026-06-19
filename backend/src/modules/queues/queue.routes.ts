import { Router } from 'express';
import {
  getQueue,
  startQueue,
  pauseQueue,
  callNext,
  markCompleted,
  markSkipped,
  markDelayed,
  getLiveQueue,
} from './queue.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';

const router = Router();

router.get('/doctor/:doctorId', getLiveQueue);
router.get('/doctor/:doctorId/full', authenticate, authorize('DOCTOR', 'ADMIN'), getQueue);
router.post('/doctor/:doctorId/start', authenticate, authorize('DOCTOR'), startQueue);
router.post('/doctor/:doctorId/pause', authenticate, authorize('DOCTOR'), pauseQueue);
router.post('/doctor/:doctorId/next', authenticate, authorize('DOCTOR'), callNext);
router.patch('/entry/:entryId/complete', authenticate, authorize('DOCTOR'), markCompleted);
router.patch('/entry/:entryId/skip', authenticate, authorize('DOCTOR'), markSkipped);
router.patch('/entry/:entryId/delay', authenticate, authorize('DOCTOR'), markDelayed);

export default router;
