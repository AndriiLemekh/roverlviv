import { Router } from 'express';
import { deleteReservation, postReservation } from '../controllers/reservations.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const reservationsRouter = Router();

reservationsRouter.use(requireAuth);
reservationsRouter.post('/', postReservation);
reservationsRouter.delete('/:id', deleteReservation);
