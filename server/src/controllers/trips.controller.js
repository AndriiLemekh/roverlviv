import { z } from 'zod';
import { bikeIdBodySchema, idParamsSchema, validate } from '../lib/validate.js';
import { endTrip, startTrip } from '../services/trips.service.js';

const endTripSchema = z.object({
  stationId: z.number().int().positive(),
});

export async function postTripStart(req, res) {
  const { bikeId } = validate(bikeIdBodySchema, req.body);

  res.status(201).json(await startTrip(req.user.id, bikeId));
}

export async function postTripEnd(req, res) {
  const { id } = validate(idParamsSchema, req.params);
  const { stationId } = validate(endTripSchema, req.body);

  res.json(await endTrip(req.user.id, id, stationId));
}
