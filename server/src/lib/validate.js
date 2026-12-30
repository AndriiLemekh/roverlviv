import { z } from 'zod';
import { HttpError } from './httpError.js';

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const bikeIdBodySchema = z.object({
  bikeId: z.number().int().positive(),
});

export function validate(schema, input) {
  const result = schema.safeParse(input);

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new HttpError(400, 'VALIDATION_ERROR', message);
  }

  return result.data;
}
