import dotenv from "dotenv";

dotenv.config();

const required = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const PORT = Number(process.env.PORT) || 5050;
export const MONGODB_CONNECTION = required("MONGODB_URI");
export const JWT_SECRET = required("JWT_SECRET");
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export const MAX_JSON_SIZE = process.env.MAX_JSON_SIZE || "10mb";
export const URL_ENCODED = true;

export const REQUEST_LIMIT_TIME =
  Number(process.env.REQUEST_LIMIT_TIME_MS) || 15 * 60 * 1000;
export const REQUEST_LIMIT_NUMBER =
  Number(process.env.REQUEST_LIMIT_MAX) || 3600;

export const WEB_CACHE = false;
