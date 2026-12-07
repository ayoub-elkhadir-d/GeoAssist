function validateLogin(request, response, next) {
  const { email, password } = request.body || {};

  if (typeof email !== "string" || !email.trim()) {
    return response.status(400).json({
      success: false,
      error: "A valid email is required.",
    });
  }
  if (typeof password !== "string" || !password) {
    return response.status(400).json({
      success: false,
      error: "A password is required.",
    });
  }

  return next();
}

module.exports = { validateLogin };