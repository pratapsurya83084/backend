import { pool } from "../config/db.js";
import { configDotenv } from "dotenv";

export const createUserTable = async () => {
  try {
 await pool.query(`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`);

    console.log("✅ Users table created");
  } catch (error) {
    console.error("❌ Error creating users table:", error.message);
  }
};