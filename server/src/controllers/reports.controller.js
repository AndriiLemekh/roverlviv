import { z } from 'zod';
import { validate } from '../lib/validate.js';
import { createReport, getUserReports } from '../services/reports.service.js';

const reportSchema = z.object({
  bikeCode: z.string().trim().toUpperCase().min(1).max(20),
  category: z.enum(['brakes', 'chain', 'tire', 'battery', 'lights', 'other']),
  description: z.string().trim().min(10).max(1000),
});

export async function postReport(req, res) {
  const report = validate(reportSchema, req.body);

  res.status(201).json(await createReport(req.user.id, report));
}

export async function listMyReports(req, res) {
  res.json(await getUserReports(req.user.id));
}
