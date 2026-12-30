import { Router } from 'express';
import { postTripEnd, postTripStart } from '../controllers/trips.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const tripsRouter = Router();

tripsRouter.use(requireAuth);
tripsRouter.post('/start', postTripStart);
tripsRouter.post('/:id/end', postTripEnd);
