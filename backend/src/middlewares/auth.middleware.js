const { verifyToken } = require("../services/auth.service");

function authenticateToken(req, res, next) {
  const authorization = req.get("authorization");
  const match = authorization && authorization.split(' ')[1];

  if (!match) {
    return res.status(401).json({
      success: false,
      error: "Authentication required.",
    });
  }

  const result = verifyToken(match);

  if (!result.success ||!result.data ||typeof result.data.userId !== "string" ||typeof result.data.role !== "string") {
    return res.status(401).json({
      success: false,
      error: "Invalid or expired token.",
    });
  }

  req.user = result.data;
  return next();
}

module.exports = authenticateToken;