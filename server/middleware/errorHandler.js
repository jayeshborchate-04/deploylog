function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler: every thrown/forwarded error ends up here with a consistent JSON shape.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id format' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'A record with that value already exists' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(', ') });
  }
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
}

module.exports = { notFound, errorHandler };
