// src/app.js
import "dotenv/config.js";
import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";

import adminRoutes from "./admin/routes.js";
import qrRoutes from "./qr/routes.js";
import unlockRoutes from "./unlock/routes.js";
import { pool } from "./db.js";

const app = express();

// Seguridad básica (no bloquea imágenes remotas)
app.use(helmet({ crossOriginResourcePolicy: false }));

// Logs
app.use(morgan("dev"));

// Cookies y JSON
app.use(cookieParser());
app.use(express.json());

// CORS (FRONT en 4321)
app.use(
  cors({
    origin: ["http://localhost:4321"],
    credentials: true, // necesario para cookies
  })
);

// Rutas
app.use("/admin", adminRoutes);
app.use("/qr", qrRoutes);
app.use("/unlock", unlockRoutes);

// Healthcheck
app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, db: true });
  } catch {
    res.status(500).json({ ok: false, db: false });
  }
});

// 404 por defecto
app.use((_req, res) => res.status(404).json({ error: "Not found" }));

const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});
