import { z } from 'zod';
import { bikeIdBodySchema, idParamsSchema, validate } from '../lib/validate.js';
import { getCompletedTrips } from '../services/tripHistory.service.js';
import { endTrip, startTrip } from '../services/trips.service.js';

const endTripSchema = z.object({
  stationId: z.number().int().positive(),
});

const pageSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
});

export async function listTrips(req, res) {
  const { page } = validate(pageSchema, req.query);

  res.json(await getCompletedTrips(req.user.id, page));
}

export async function postTripStart(req, res) {
  const { bikeId } = validate(bikeIdBodySchema, req.body);

  res.status(201).json(await startTrip(req.user.id, bikeId));
}

export async function postTripEnd(req, res) {
  const { id } = validate(idParamsSchema, req.params);
  const { stationId } = validate(endTripSchema, req.body);

  res.json(await endTrip(req.user.id, id, stationId));
}
