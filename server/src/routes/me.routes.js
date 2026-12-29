import { Router } from 'express';
import { getMe } from '../controllers/me.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const meRouter = Router();

meRouter.use(requireAuth);
meRouter.get('/', getMe);
