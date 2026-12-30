import 'express';
import type { SafeUser } from '../models/user.model';

declare global {
  namespace Express {
    interface Request {
      user?: SafeUser;
    }
  }
}
