const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function generateToken(user) {
  const payload = {
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, process.env.JWT_SECRET_KEY, { expiresIn: "1h" });
}

function verifyToken(token) {
  try {
    const data = jwt.verify(token, process.env.JWT_SECRET_KEY);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function login(email, password) {
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return { success: false, error: "Email and password are required." };
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() })
    .select("+passwordHash");

  if (!user || !user.active) {
    return { success: false, error: "Invalid email or password." };
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    return { success: false, error: "Invalid email or password." };
  }

  return {
    success: true,
    data: {
      email: user.email,
      role: user.role,
      userId: user._id.toString(),
      token: generateToken(user),
    },
  };
}

module.exports = { generateToken, verifyToken, login };