const connectDB = require("./utils/db");
const { verifyAuth } = require("./utils/auth");
const { respond, handleCors } = require("./utils/response");
const Meeting = require("../../models/Meeting");

const createMeetingId = () => {
  const first = Math.random().toString(36).slice(2, 6);
  const second = Math.random().toString(36).slice(2, 6);
  return `${first}-${second}`;
};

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
    const body = JSON.parse(event.body || "{}");
    const title = (body.title ? String(body.title) : "LeadVidya Class").trim();
    const meetingId = createMeetingId();

    const meeting = await Meeting.create({
      meetingId,
      title,
      status: "waiting",
    });

    return respond(201, {
      meeting: { id: meeting.meetingId, title: meeting.title, started: false },
    });
  } catch (err) {
    return respond(500, { message: "Server error", error: err.message });
  }
};
