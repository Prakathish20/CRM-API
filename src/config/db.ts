import dotenv from "dotenv";
import { Pool, PoolConfig } from "pg";

dotenv.config();

// Hosting platforms (Render, Neon, ...) give ONE connection string: DATABASE_URL.
// Locally we use the separate DB_* variables from .env.
function buildConfig(): PoolConfig {
  // Some hosted databases need SSL. Set DB_SSL=true if your host asks for it.
  const sslOption = process.env.DB_SSL === "true" ? { ssl: { rejectUnauthorized: false } } : {};

  if (process.env.DATABASE_URL) {
    return { connectionString: process.env.DATABASE_URL, ...sslOption };
  }

  // Fail fast if a required variable is missing
  const required = ["DB_HOST", "DB_PORT", "DB_USER", "DB_PASSWORD", "DB_NAME"];
  for (const name of required) {
    if (!process.env[name]) {
      throw new Error(`Missing environment variable: ${name} (or set DATABASE_URL)`);
    }
  }

  return {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ...sslOption,
  };
}

export const pool = new Pool(buildConfig());