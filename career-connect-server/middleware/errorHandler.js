/**
 * Central Express error-handling middleware.
 *
 * Drop this in as e.g. `middleware/errorHandler.js` in career-connect-server,
 * then mount it LAST in server.js/app.js — after all routes, after the
 * static file serving, and after the notFound handler below.
 *
 * Every error (thrown, passed to next(err), or an unhandled async rejection
 * caught by express-async-errors / a wrapping try/catch) ends up here and is
 * returned as a consistent shape:
 *   { success: false, message: "..." }
 */

// 404 handler — put this right before errorHandler, after all routes.
const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  // If a route already set a status code (e.g. res.status(400)) before
  // throwing, respect it; otherwise fall back to the error's own status,
  // then 500.
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : err.statusCode || 500;
  let message = err.message || 'Server Error';

  // Mongoose bad ObjectId (CastError) -> 404 instead of a raw 500.
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Resource not found';
  }

  // Mongoose validation errors -> 400 with a combined message.
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  // Mongo duplicate key error -> 400.
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0];
    message = field ? `${field} already in use` : 'Duplicate field value';
  }

  // JWT errors -> 401.
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expired, please log in again';
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Stack traces only in development — never leak them in production.
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
