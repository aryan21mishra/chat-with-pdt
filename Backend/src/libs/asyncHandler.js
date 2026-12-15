[/**
 * Wraps an async route handler to automatically catch errors
 * and forward them to Express's next() error middleware.
 *
 * @param {Function} requestHandler - Async express route handler
 * @returns {Function} Express middleware function
 */]
const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err));
  };
};

export { asyncHandler };

