/**
 * Role-based authorization middleware returning 403 if req.user.role is not permitted.
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: insufficient permissions for this resource.',
      });
    }
    return next();
  };
}

module.exports = authorize;
