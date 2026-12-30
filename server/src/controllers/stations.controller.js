import { z } from 'zod';
import { idParamsSchema, validate } from '../lib/validate.js';
import { findNearestStations } from '../services/geo.service.js';
import { getActiveStations, getStationById } from '../services/stations.service.js';

// Without min(1) an empty value would become the coordinate 0.
function coordinateSchema(limit) {
  return z.string().trim().min(1).pipe(z.coerce.number().min(-limit).max(limit));
}

const nearestSchema = z.object({
  lat: coordinateSchema(90),
  lng: coordinateSchema(180),
  type: z.enum(['classic', 'electric']).optional(),
});

export async function listStations(req, res) {
  res.json(await getActiveStations());
}

export async function listNearestStations(req, res) {
  const { lat, lng, type } = validate(nearestSchema, req.query);
  const stations = await getActiveStations();

  res.json(findNearestStations(stations, { lat, lng }, type));
}

export async function getStation(req, res) {
  const { id } = validate(idParamsSchema, req.params);
  res.json(await getStationById(id));
}
