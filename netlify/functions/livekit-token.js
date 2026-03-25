const { AccessToken } = require("livekit-server-sdk");
const connectDB = require("./utils/db");
const { verifyAuth } = require("./utils/auth");
const { respond, handleCors } = require("./utils/response");
const Meeting = require("../../models/Meeting");

exports.handler = async (event) => {
  const cors = handleCors(event);
  if (cors) return cors;

  if (event.httpMethod !== "POST") {
    return respond(405, { message: "Method not allowed" });
  }

  const admin = verifyAuth(event.headers);
  if (!admin) {
    return respond(401, { message: "No auth token provided." });
  }

  await connectDB();

  try {
    const { roomName, identity } = JSON.parse(event.body || "{}");

    const meeting = await Meeting.findOne({ meetingId: roomName });
    if (!meeting) {
      return respond(404, { message: "Meeting not found" });
    }

    const isAdmitted = meeting.participants.find(
      (p) => p.name === identity && (p.status === "admitted" || p.role === "admin")
    );
    if (!isAdmitted && admin.role !== "admin") {
      return respond(403, { message: "Not permitted to join room media yet." });
    }

    const at = new AccessToken(
      process.env.LIVEKIT_API_KEY || "dev_key",
      process.env.LIVEKIT_API_SECRET || "dev_secret",
      { identity, ttl: "2h" }
    );

    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      roomAdmin: admin.role === "admin",
    });

    return respond(200, {
      token: at.toJwt(),
      url: process.env.LIVEKIT_URL || "wss://your-livekit-server.livekit.cloud",
    });
  } catch (err) {
    return respond(500, { message: "Failed to generate LiveKit token", error: err.message });
  }
};
