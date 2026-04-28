const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

let isConnected = false;

const connectDB = async () => {
    if (isConnected) {
        console.log("=> Using existing database connection");
        return;
    }

    try {
        const db = await mongoose.connect(process.env.MONGO_URI);
        isConnected = db.connections[0].readyState;
        console.log("MongoDB is connected successfully!");
    } catch (err) {
        console.error("❌ Database connection failed:", err.message);
        console.warn("⚠️  Bharat Lumina: Operating in LOCAL JSON MODE (Failover).");
        // No process.exit here, let it fall back
    }
};

module.exports = connectDB;
