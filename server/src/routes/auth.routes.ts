import { Router } from 'express';
import {
  getMeController,
  loginController,
  logoutController,
  registerController,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth.middleware';

const authRouter = Router();

authRouter.post('/register', registerController);
authRouter.post('/login', loginController);
authRouter.post('/logout', logoutController);
authRouter.get('/me', requireAuth, getMeController);

export { authRouter };
