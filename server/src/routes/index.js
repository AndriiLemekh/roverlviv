import { Router } from 'express';
import { bikeTypesRouter } from './bikeTypes.routes.js';
import { healthRouter } from './health.routes.js';
import { meRouter } from './me.routes.js';
import { pricingRouter } from './pricing.routes.js';
import { reportsRouter } from './reports.routes.js';
import { reservationsRouter } from './reservations.routes.js';
import { stationsRouter } from './stations.routes.js';
import { tripsRouter } from './trips.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/bike-types', bikeTypesRouter);
apiRouter.use('/me', meRouter);
apiRouter.use('/pricing', pricingRouter);
apiRouter.use('/reports', reportsRouter);
apiRouter.use('/reservations', reservationsRouter);
apiRouter.use('/stations', stationsRouter);
apiRouter.use('/trips', tripsRouter);
