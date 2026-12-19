import app from "./app";
import { pool } from "./config/db";

const port = Number(process.env.PORT) || 3000;

async function start(): Promise<void> {
  // Check DB connection before accepting requests
  await pool.query("SELECT 1");
  console.log("Connected to PostgreSQL");

  app.listen(port, () => {
    console.log(`CRM API running on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
