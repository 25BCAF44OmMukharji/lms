const connectDB = require('../config/db');

console.log("🔍 Attempting to connect to Bharat Lumina Database using official config...");

connectDB()
    .then(() => {
        console.log("✅ SUCCESS: Official config connection established!");
        process.exit(0);
    })
    .catch(err => {
        console.error("❌ ERROR: Connection Failed!");
        console.error("Details:", err.message);
        process.exit(1);
    });
