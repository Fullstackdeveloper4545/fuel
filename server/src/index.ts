import "dotenv/config";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import { appendFile } from "fs/promises";
import { env } from "./env";

const app = express();

app.use(
  cors({
    origin: env.SITE_URL,
    methods: ["GET", "POST", "OPTIONS"],
  })
);

app.use(express.json({ limit: "1mb" }));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "fueal-server",
    uptime: process.uptime(),
  });
});

app.post("/api/events", async (req, res) => {
  if (!env.ENABLE_BACKEND) {
    return res.status(503).json({ error: "Backend disabled" });
  }

  const { type, ts, meta } = req.body ?? {};
  if (!type || typeof ts !== "number") {
    return res.status(400).json({ error: "type and numeric ts are required" });
  }

  const payload = {
    type,
    ts,
    meta: meta ?? {},
  };

  console.log("event:", JSON.stringify(payload));

  if (env.EVENT_LOG_PATH) {
    try {
      await appendFile(env.EVENT_LOG_PATH, `${JSON.stringify(payload)}\n`, "utf8");
    } catch (err) {
      console.error("failed to write event log", err);
    }
  }

  res.status(202).json({ accepted: true });
});

app.listen(env.PORT, () => {
  console.log(`Server listening on http://localhost:${env.PORT}`);
  if (!env.ENABLE_BACKEND) {
    console.warn("Backend event ingestion is disabled (ENABLE_BACKEND=false); /api/events will return 503.");
  }
});
