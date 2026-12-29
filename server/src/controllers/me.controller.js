import { getProfile } from '../services/profiles.service.js';

export async function getMe(req, res) {
  const profile = await getProfile(req.user.id);

  res.json({ id: req.user.id, email: req.user.email, ...profile });
}
