// src/qr/routes.js
import { Router } from "express";
// Import flexible para que funcione con tu export actual de db.js
import * as db from "../db.js";
const pool = db.pool || db.default || db; // usa el que exista

const router = Router();

/* …deja aquí el resto de tus rutas existentes (create, status, etc.) … */

/**
 * GET /qr/redeem?t=TOKEN
 * - Valida el token
 * - Devuelve productos permitidos y max_age (segundos) para que el FRONT (4321) guarde cookies
 * - No intenta setear cookies cross-origin
 */
router.get("/redeem", async (req, res) => {
  try {
    const t = (req.query.t || "").toString().trim();
    if (!t) return res.status(400).json({ ok: false, error: "missing token" });

    const [rows] = await pool.query(
      "SELECT id, metadata, expires_at FROM qr_tokens WHERE token = ? LIMIT 1",
      [t]
    );
    if (!rows?.length) return res.status(404).json({ ok: false, error: "invalid token" });

    const row = rows[0];

    // Expiración
    const now = Date.now();
    const expMs = new Date(row.expires_at).getTime();
    if (!expMs || expMs <= now) {
      return res.status(410).json({ ok: false, error: "expired" });
    }

    // metadata → products[]
    let meta = row.metadata;
    if (typeof meta === "string") {
      try { meta = JSON.parse(meta); } catch { meta = {}; }
    }
    const products = Array.isArray(meta?.products) ? meta.products : [];

    // segundos restantes (para cookies del FRONT)
    const max_age = Math.max(60, Math.floor((expMs - now) / 1000)); // mínimo 60s

    // (opcional) auditar uso
    await pool.query(
      "INSERT INTO unlock_audits (token_id, ip, user_agent) VALUES (?, ?, ?)",
      [row.id, req.ip || "", req.get("user-agent") || ""]
    );

    return res.json({ ok: true, unlocked: true, products, max_age });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, error: "server error" });
  }
});

export default router;
