import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);
dotenv.config();

const url = process.env.MONGO_URL;
let db;

export const conn = async () => {
    try {
        if (!db) {
            db = await mongoose.connect(url);
            console.log("✅ MongoDB Connected to Resource Booking DB");
        }
        return db;
    } catch (err) {
        console.error("❌ MongoDB Error:", err);
    }
}