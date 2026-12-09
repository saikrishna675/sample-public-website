
require("dotenv").config();

const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const port = Number(process.env.PORT) || 3000;

const requiredEnv = [
  "DB_HOST",
  "DB_PORT",
  "DB_NAME",
  "DB_USER",
  "DB_PASSWORD"
];

const missingEnv = requiredEnv.filter((key) => !process.env[key]);

if (missingEnv.length) {
  console.error(`Missing environment variables: ${missingEnv.join(", ")}`);
  process.exit(1);
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: process.env.DB_SSL === "true"
    ? { rejectUnauthorized: false }
    : false
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Automatically create the contact_messages table
async function createContactTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.contact_messages
    (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(254) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log("contact_messages table is ready.");
}

// Database health check
app.get("/api/health", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        current_database() AS database_name,
        current_schema() AS schema_name,
        NOW() AS server_time
    `);

    res.json({
      status: "ok",
      database: result.rows[0].database_name,
      schema: result.rows[0].schema_name,
      serverTime: result.rows[0].server_time
    });
  } catch (error) {
    console.error("Database health check failed:", error.message);
    res.status(500).json({
      status: "error",
      message: "Cannot connect to the database."
    });
  }
});

// Save contact form messages
app.post("/api/contact", async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim();
  const message = String(req.body.message || "").trim();

  if (!name || !email || !message) {
    return res.status(400).json({
      message: "Please complete all fields."
    });
  }

  if (
    name.length > 100 ||
    email.length > 254 ||
    message.length > 3000
  ) {
    return res.status(400).json({
      message: "One or more fields are too long."
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      message: "Please enter a valid email address."
    });
  }

  try {
    await pool.query(
      `INSERT INTO public.contact_messages
       (name, email, message)
       VALUES ($1, $2, $3)`,
      [name, email, message]
    );

    res.status(201).json({
      message: "Thank you! Your message has been saved."
    });

  } catch (error) {
    console.error("Saving contact message failed:", error.message);

    res.status(500).json({
      message: "The message could not be saved. Please try again later."
    });
  }
});

// Serve website
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Start only after the table is ready
async function startServer() {
  try {
    await createContactTable();

    app.listen(port, () => {
      console.log(`Website is running on port ${port}`);
    });

  } catch (error) {
    console.error("Database initialization failed:", error.message);
    process.exit(1);
  }
}

startServer();
