import { Router } from 'express';
import { getTravelTime } from './maps.controller';

const router = Router();
router.get('/travel-time', getTravelTime);
export default router;
