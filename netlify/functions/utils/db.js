const mongoose = require("mongoose");

let cachedConnection = null;

const connectDB = async () => {
  if (cachedConnection && cachedConnection.readyState === 1) {
    return cachedConnection;
  }

  const uri =
    process.env.MONGODB_URI ||
    "mongodb+srv://yspinfotech:Ydbaba@yspinfotech.canzyol.mongodb.net/zoom-clone";

  const conn = await mongoose.connect(uri);
  cachedConnection = conn.connection;
  return cachedConnection;
};

module.exports = connectDB;
