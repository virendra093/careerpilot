import { sendError } from '../utils/response.js';

/**
 * Validates req.body (or specified target) against a Zod schema.
 */
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return sendError(res, issues[0]?.message || 'Invalid input data.', 400, {
        code: 'VALIDATION_ERROR',
        errors: issues,
      });
    }
    req.validatedBody = result.data;
    return next();
  };
}
