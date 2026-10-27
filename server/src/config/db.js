import mongoose from "mongoose";
import dns from "node:dns";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
} catch {
  // Ignore if restricted
}

let connectPromise = null;
let lastAttemptTime = 0;

// 1 = connected, 2 = connecting
export const isDbConnected = () => mongoose.connection.readyState === 1;

mongoose.connection.on("connected", () => {
  console.log(`✅ MongoDB Atlas Connected: ${mongoose.connection.host}`);
});

mongoose.connection.on("disconnected", () => {
  console.warn("⚠️ MongoDB Atlas connection lost. Mongoose will auto-reconnect...");
});

export const connectDB = async () => {
  // If already connected, return immediately
  if (mongoose.connection.readyState === 1) return true;

  // If currently in the middle of connecting, wait for existing promise
  if (mongoose.connection.readyState === 2 && connectPromise) {
    return connectPromise;
  }

  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes("YOUR_REAL_PASSWORD")) {
    return false;
  }

  // Throttle reconnect attempts to once every 5 seconds during a network drop
  const now = Date.now();
  if (now - lastAttemptTime < 5000 && connectPromise) {
    return connectPromise;
  }
  lastAttemptTime = now;

  connectPromise = mongoose
    .connect(process.env.MONGO_URI, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 8000,
      socketTimeoutMS: 45000,
      heartbeatFrequencyMS: 10000,
      family: 4,
    })
    .then(() => {
      connectPromise = null;
      return true;
    })
    .catch((err) => {
      connectPromise = null;
      console.warn(
        `⚠️ MongoDB Atlas temporary network issue (${err.message}). Will auto-retry on next request.`
      );
      return false;
    });

  return connectPromise;
};