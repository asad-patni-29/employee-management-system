import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(__dirname, "../../.env") });

/**
 * Environment variable configuration
 * Validates and exports all required environment variables
 */

interface EnvConfig {
  PORT: number;
  NODE_ENV: string;
  MONGO_URI: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  CLOUDINARY_CLOUD_NAME?: string;
  CLOUDINARY_API_KEY?: string;
  CLOUDINARY_API_SECRET?: string;
  CORS_ORIGIN?: string;
}

const validateEnv = (): void => {
  const required = ["MONGO_URI", "JWT_SECRET", "JWT_EXPIRES_IN"];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}\n` +
        "Please check your .env file and ensure all required variables are set.",
    );
  }

  const cloudinaryVars = [
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  ];

  const missingCloudinary = cloudinaryVars.filter((key) => !process.env[key]);

  if (
    missingCloudinary.length > 0 &&
    missingCloudinary.length < cloudinaryVars.length
  ) {
    console.warn(
      `⚠️  Warning: Some Cloudinary variables are missing: ${missingCloudinary.join(", ")}`,
    );
  }
};

validateEnv();

export const config = {
  port: parseInt(process.env.PORT || "5000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || process.env.MONGODB_URI || "",
  jwt: {
    secret: process.env.JWT_SECRET || "",
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  },
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
  },
};

// For backward compatibility
const env: EnvConfig = {
  PORT: config.port,
  NODE_ENV: config.nodeEnv,
  MONGO_URI: config.mongoUri,
  JWT_SECRET: config.jwt.secret,
  JWT_EXPIRES_IN: config.jwt.expiresIn,
  CLOUDINARY_CLOUD_NAME: config.cloudinary.cloudName,
  CLOUDINARY_API_KEY: config.cloudinary.apiKey,
  CLOUDINARY_API_SECRET: config.cloudinary.apiSecret,
  CORS_ORIGIN: config.cors.origin,
};

export default env;
