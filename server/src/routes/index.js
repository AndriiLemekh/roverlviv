import { Router } from 'express';
import { bikeTypesRouter } from './bikeTypes.routes.js';
import { healthRouter } from './health.routes.js';
import { stationsRouter } from './stations.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/bike-types', bikeTypesRouter);
apiRouter.use('/stations', stationsRouter);
