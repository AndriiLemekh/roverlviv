import { Router } from 'express';
import { getMe, getMyActive } from '../controllers/me.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const meRouter = Router();

meRouter.use(requireAuth);
meRouter.get('/', getMe);
meRouter.get('/active', getMyActive);
