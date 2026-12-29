import { Router } from 'express';
import { estimateCost } from '../controllers/pricing.controller.js';

export const pricingRouter = Router();

pricingRouter.post('/estimate', estimateCost);
