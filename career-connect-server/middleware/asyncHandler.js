/**
 * Wraps an async route/controller so any rejected promise (thrown error,
 * failed await, etc.) is forwarded to next(err) automatically instead of
 * crashing the process or hanging the request.
 *
 * Usage:
 *   const asyncHandler = require('../middleware/asyncHandler');
 *   router.get('/jobs/:id', asyncHandler(async (req, res) => {
 *     const job = await Job.findById(req.params.id);
 *     if (!job) {
 *       const err = new Error('Job not found');
 *       err.statusCode = 404;
 *       throw err;
 *     }
 *     res.json({ success: true, job });
 *   }));
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
