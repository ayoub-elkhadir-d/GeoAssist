function authorizeRole(req, res, next, requiredRole) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: "Authentication required.",
    });
  }

  if (req.user.role !== requiredRole) {
    return res.status(403).json({
      success: false,
      error: "You do not have permission to access this resource.",
    });
  }

  return next();
}

function requireClient(req, res, next) {
  return authorizeRole(req, res, next, "client");
}

function requireTechnician(req, res, next) {
  return authorizeRole(req, res, next, "technician");
}

module.exports = { requireClient, requireTechnician };