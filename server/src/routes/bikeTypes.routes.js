import { Router } from 'express';
import { listBikeTypes } from '../controllers/bikeTypes.controller.js';

export const bikeTypesRouter = Router();

bikeTypesRouter.get('/', listBikeTypes);
