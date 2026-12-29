import { idParamsSchema, validate } from '../lib/validate.js';
import { getActiveStations, getStationById } from '../services/stations.service.js';

export async function listStations(req, res) {
  res.json(await getActiveStations());
}

export async function getStation(req, res) {
  const { id } = validate(idParamsSchema, req.params);
  res.json(await getStationById(id));
}
