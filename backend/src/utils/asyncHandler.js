/**
 * Async Handler Utility
 *
 * Express middleware handlers are often async functions.
 * Without this utility, you'd need try-catch in every controller.
 *
 * This wrapper catches errors and passes them to Express's error handler.
 *
 * Before (without asyncHandler):
 *   const getUser = async (req, res, next) => {
 *     try {
 *       // logic
 *     } catch (err) {
 *       next(err);
 *     }
 *   };
 *
 * After (with asyncHandler):
 *   const getUser = asyncHandler(async (req, res, next) => {
 *     // logic - errors automatically forwarded
 *   });
 */

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
