import { Router } from 'express';
import { updateProfile } from './user.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();
router.put('/profile', authenticate, updateProfile);
export default router;
