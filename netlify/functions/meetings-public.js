const connectDB = require("./utils/db");
const { respond, handleCors } = require("./utils/response");
const Meeting = require("../../models/Meeting");

exports.handler = async (event) => {
  const cors = handleCors(event);
  if (cors) return cors;

  if (event.httpMethod !== "GET") {
    return respond(405, { message: "Method not allowed" });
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

    return respond(200, {
      meeting: {
        id: meeting.meetingId,
        title: meeting.title,
        started: meeting.status === "active",
      },
    });
  } catch (err) {
    return respond(500, { message: "Server error" });
  }
};
