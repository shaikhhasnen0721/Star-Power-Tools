import crypto from "crypto";
import jwt from "jsonwebtoken";

// Ephemeral fallback only for local development if JWT_SECRET is not set yet.
let devFallbackSecret = null;

/**
 * Returns the JWT signing secret from environment variables.
 * In production, JWT_SECRET must be explicitly configured.
 */
export const getJwtSecret = () => {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable is required in production.");
  }

  if (!devFallbackSecret) {
    devFallbackSecret = crypto.randomBytes(32).toString("hex");
    console.warn(
      "Warning: JWT_SECRET is not set in .env. Using a temporary development secret (tokens reset on restart)."
    );
  }

  return devFallbackSecret;
};

/**
 * Signs a JWT containing the user's ID and role.
 */
export const signToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};
