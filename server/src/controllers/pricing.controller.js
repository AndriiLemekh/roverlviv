import { z } from 'zod';
import { validate } from '../lib/validate.js';
import { getBikeTypeByCode } from '../services/bikeTypes.service.js';
import { calculateTripCost } from '../services/pricing.service.js';

const MAX_ESTIMATE_MINUTES = 30 * 24 * 60;

const estimateSchema = z.object({
  bikeType: z.enum(['classic', 'electric']),
  durationMinutes: z.number().int().min(0).max(MAX_ESTIMATE_MINUTES),
});

export async function estimateCost(req, res) {
  const { bikeType, durationMinutes } = validate(estimateSchema, req.body);
  const tariff = await getBikeTypeByCode(bikeType);

  res.json(calculateTripCost(durationMinutes * 60, tariff));
}
