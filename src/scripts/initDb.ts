import fs from "fs";
import path from "path";
import { pool } from "../config/db";

// Creates the contacts table from sql/schema.sql
async function init(): Promise<void> {
  const sql = fs.readFileSync(path.join(__dirname, "../../sql/schema.sql"), "utf8");
  await pool.query(sql);
  console.log("Database initialised: contacts table is ready");
  await pool.end();
}

init().catch((err) => {
  console.error("DB init failed:", err);
  process.exit(1);
});
