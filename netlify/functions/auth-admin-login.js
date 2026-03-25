const jwt = require("jsonwebtoken");
const connectDB = require("./utils/db");
const { JWT_SECRET } = require("./utils/auth");
const { respond, handleCors } = require("./utils/response");
const User = require("../../models/User");

const ADMIN_ID = process.env.ADMIN_ID || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

exports.handler = async (event) => {
  const cors = handleCors(event);
  if (cors) return cors;

  if (event.httpMethod !== "POST") {
    return respond(405, { message: "Method not allowed" });
  }

  await connectDB();

  const { adminId, password } = JSON.parse(event.body || "{}");

  if (adminId === ADMIN_ID && password === ADMIN_PASSWORD) {
    const token = jwt.sign({ role: "admin", adminId: ADMIN_ID }, JWT_SECRET, { expiresIn: "8h" });
    return respond(200, { token, adminId: ADMIN_ID });
  }

  const user = await User.findOne({ username: adminId, password });
  if (user) {
    const token = jwt.sign({ role: user.role, userId: user._id }, JWT_SECRET, { expiresIn: "8h" });
    return respond(200, { token, adminId: user.username });
  }

  return respond(401, { message: "Invalid admin credentials" });
};
