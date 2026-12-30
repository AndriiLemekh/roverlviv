import { bikeIdBodySchema, idParamsSchema, validate } from '../lib/validate.js';
import { cancelReservation, createReservation } from '../services/reservations.service.js';

export async function postReservation(req, res) {
  const { bikeId } = validate(bikeIdBodySchema, req.body);

  res.status(201).json(await createReservation(req.user.id, bikeId));
}

export async function deleteReservation(req, res) {
  const { id } = validate(idParamsSchema, req.params);

  await cancelReservation(req.user.id, id);
  res.status(204).end();
}
