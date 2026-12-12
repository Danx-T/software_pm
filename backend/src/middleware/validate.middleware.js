const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function requireValidUuidParam(...paramNames) {
  return (req, res, next) => {
    for (const paramName of paramNames) {
      const value = req.params?.[paramName];
      if (!value || !UUID_REGEX.test(value)) {
        return res.status(400).json({
          error: `Invalid UUID format for parameter '${paramName}'`,
        });
      }
    }
    return next();
  };
}

export function validateClubCreatePayload(req, res, next) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';

  if (name.length < 2 || name.length > 120) {
    return res.status(400).json({ error: 'Club name must be between 2 and 120 characters' });
  }

  if (description.length < 5 || description.length > 1000) {
    return res.status(400).json({ error: 'Club description must be between 5 and 1000 characters' });
  }

  return next();
}
