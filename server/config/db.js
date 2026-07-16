// ============================================================
// server/config/db.js
// Connects to MongoDB Atlas using MONGODB_URI from .env
// Falls back to MongoMemoryServer if Atlas is unreachable
// ============================================================
const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error("❌ MONGODB_URI is not defined in .env");
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      socketTimeoutMS: 45000,
      family: 4
    });

    const host = conn.connection.host;
    const dbName = conn.connection.name;

    console.log("====================================");
    console.log("✅ MongoDB Connected Successfully");
    console.log("Host:\n" + host);
    console.log("Database:\n" + dbName);
    console.log("====================================");
  } catch (atlasErr) {
    console.warn("⚠️  Atlas connection failed, using in-memory DB:", atlasErr.message);

    // Fallback: MongoMemoryServer (for local dev without Atlas access)
    const { MongoMemoryServer } = require("mongodb-memory-server");
    const mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    console.log("====================================");
    console.log("✅ MongoDB In-Memory Connected");
    console.log("Host:\nlocalhost (in-memory)");
    console.log("Database:\ntrafficDB");
    console.log("====================================");
  }
};

module.exports = connectDB;
