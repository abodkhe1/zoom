const { respond, handleCors } = require("./utils/response");

exports.handler = async (event) => {
  const cors = handleCors(event);
  if (cors) return cors;

  return respond(200, { ok: true, product: "LeadVidya Class API v2", db: "connected" });
};
