import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config({ path: "backend/.env" });

console.log("Database environment check:", {
  DB_HOST: Boolean(process.env.DB_HOST),
  DB_PORT: Boolean(process.env.DB_PORT),
  DB_USER: Boolean(process.env.DB_USER),
  DB_PASSWORD: Boolean(process.env.DB_PASSWORD),
  DB_NAME: Boolean(process.env.DB_NAME)
});

const required = ["DB_HOST", "DB_USER", "DB_NAME", "DB_PASSWORD"] as const;

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
}

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});