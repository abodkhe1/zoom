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
    const meetingId = event.queryStringParameters && event.queryStringParameters.meetingId;
    if (!meetingId) {
      return respond(400, { message: "Missing meetingId" });
    }

    const meeting = await Meeting.findOne({ meetingId });
    if (!meeting) {
      return respond(404, { message: "Meeting not found" });
    }

    if (meeting.status !== "active") {
      meeting.status = "active";
      meeting.startedAt = new Date();
      await meeting.save();
    }

    return respond(200, {
      meeting: { id: meeting.meetingId, title: meeting.title, started: true },
    });
  } catch (err) {
    return respond(500, { message: "Server error" });
  }
};
