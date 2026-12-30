import { Router } from 'express';
import { listMyReports, postReport } from '../controllers/reports.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const reportsRouter = Router();

reportsRouter.use(requireAuth);
reportsRouter.post('/', postReport);
reportsRouter.get('/mine', listMyReports);
