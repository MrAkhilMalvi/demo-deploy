import express from "express";
import dotenv from "dotenv";
import pool from "./db.js";
import cors from "cors";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const api = express.Router();

api.get("/health-check", async (_req, res) => {
  res.json({ message: "OK" });
});

api.post("/save", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO messages (msg) VALUES ($1) RETURNING *",
      [message],
    );

    console.log("Saved to PostgreSQL:", result.rows[0]);
    res.status(200).json({ success: true, savedData: result.rows[0] });
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Failed to save to database" });
  }
});

// Serve under /api (for MiniInfra gateway) and / (for direct local calls)
app.use("/api", api);
app.use("/", api);

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend server running on http://0.0.0.0:${PORT}`);
});
