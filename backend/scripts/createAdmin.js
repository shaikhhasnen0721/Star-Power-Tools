import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import User from "../models/user.js";

dotenv.config();

/**
 * CLI script to create or promote the Shop Owner (admin) account
 * using ADMIN_EMAIL and ADMIN_PASSWORD from backend/.env.
 * Usage: npm run create-admin
 */
const createAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME?.trim() || "Shop Owner";

    if (!email || !password) {
      throw new Error(
        "ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env before running create-admin."
      );
    }

    if (String(password).length < 8) {
      throw new Error("ADMIN_PASSWORD must be at least 8 characters long.");
    }

    await connectDB();

    const passwordHash = await bcrypt.hash(String(password), 10);
    const existing = await User.findOne({ email }).select("+passwordHash");

    if (existing) {
      existing.name = name;
      existing.role = "admin";
      existing.isActive = true;
      existing.passwordHash = passwordHash;
      await existing.save();
      console.log(`Updated existing admin account: ${email}`);
    } else {
      await User.create({
        name,
        email,
        passwordHash,
        role: "admin",
        isActive: true,
      });
      console.log(`Created new admin account: ${email}`);
    }
  } catch (error) {
    console.error("Create Admin Failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("MongoDB connection closed.");
    }
  }
};

createAdmin();
