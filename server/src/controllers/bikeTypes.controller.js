import { getBikeTypes } from '../services/bikeTypes.service.js';

export async function listBikeTypes(req, res) {
  res.json(await getBikeTypes());
}
