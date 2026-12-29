import { Router } from 'express';
import { getStation, listStations } from '../controllers/stations.controller.js';

export const stationsRouter = Router();

stationsRouter.get('/', listStations);
stationsRouter.get('/:id', getStation);
