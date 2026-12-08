const authService = require("../services/auth.service");

async function getMe(req, res, next) {
  try {
    const user = await authService.getProfile(req.user.userId);
    return res.status(200).json({ success: true, user });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: "Email and password are required.",
    });
  }

  try {
    const result = await authService.login(email, password);

    if (!result.success) {
      return res.status(401).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

function logout(_req, res) {
  return res.status(200).json({
    success: true,
    message: "Remove the saved token from the client.",
  });
}

module.exports = { login, logout, getMe };
