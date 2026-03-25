const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "leadvidya_dev_secret_change_me";

const verifyAuth = (headers) => {
  const authHeader = headers.authorization || headers.Authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token) {
    return null;
  }

  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
};

module.exports = { verifyAuth, JWT_SECRET };
