import { Router } from 'express';
import {
  getStation,
  listNearestStations,
  listStations,
} from '../controllers/stations.controller.js';

export const stationsRouter = Router();

stationsRouter.get('/', listStations);
stationsRouter.get('/nearest', listNearestStations); // before /:id, or "nearest" would be an id
stationsRouter.get('/:id', getStation);
