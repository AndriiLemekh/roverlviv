import { getActive } from '../services/active.service.js';
import { getProfile } from '../services/profiles.service.js';

export async function getMe(req, res) {
  const profile = await getProfile(req.user.id);

  res.json({ id: req.user.id, email: req.user.email, ...profile });
}

export async function getMyActive(req, res) {
  res.json(await getActive(req.user.id));
}
