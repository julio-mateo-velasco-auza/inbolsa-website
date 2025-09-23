// src/admin/routes.js
import { Router } from "express";
import { pool } from "../db.js";
import { baseCookie } from "../config/cookies.js";
import argon2 from "argon2";
import QRCode from "qrcode";
import uid from "uid-safe";

const router = Router();

/**
 * GET /admin/auth/status
 */
router.get("/auth/status", (req, res) => {
  const logged = req.cookies?.admin_sess === "1";
  res.json({ ok: true, logged });
});

/**
 * POST /admin/auth/login
 * body { email, password }
 * - Valida admin_users.password_hash (argon2, PHC)
 * - Setea cookie admin_sess (SameSite=LAX)
 */
router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Faltan datos" });

  try {
    const [rows] = await pool.query(
      "SELECT id, email, password_hash, is_active FROM admin_users WHERE email = :email LIMIT 1",
      { email }
    );
    const user = rows?.[0];
    if (!user || !user.is_active) return res.status(401).json({ error: "Credenciales inválidas" });

    const hash = Buffer.isBuffer(user.password_hash)
      ? user.password_hash.toString()
      : String(user.password_hash || "");

    const ok = hash ? await argon2.verify(hash, password) : false;
    if (!ok) return res.status(401).json({ error: "Credenciales inválidas" });

    // Cookie de sesión admin (LAX) para que viaje en same-site (4321 → 4000)
    res.cookie("admin_sess", "1", {
      ...baseCookie,
      // baseCookie.sameSite === "lax" aquí
      maxAge: 6 * 60 * 60 * 1000, // 6 horas
    });

    res.json({ ok: true, email: user.email, logged: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error en el login" });
  }
});

/**
 * POST /admin/auth/logout
 */
router.post("/auth/logout", (_req, res) => {
  res.clearCookie("admin_sess", { ...baseCookie });
  res.json({ ok: true, logged: false });
});

/**
 * POST /admin/qr/create
 * body: { count=1, ttl_minutes=1440, metadata=null, return_png=false }
 * - Requiere cookie admin_sess=1
 * - Guarda token_hash + metadata (productos) y devuelve URLs / PNGs
 */
router.post("/qr/create", async (req, res) => {
  // Descomenta para debug:
  // console.log("cookies /admin/qr/create:", req.headers.cookie, req.cookies);

  if (req.cookies?.admin_sess !== "1") {
    return res.status(401).json({ error: "No autorizado" });
  }

  const { count = 1, ttl_minutes = 1440, metadata = null, return_png = false } = req.body || {};
  if (!Number.isInteger(count) || count < 1 || count > 200)
    return res.status(400).json({ error: "count inválido (1-200)" });
  if (!Number.isInteger(ttl_minutes) || ttl_minutes < 10 || ttl_minutes > 10080)
    return res.status(400).json({ error: "ttl_minutes inválido (10-10080)" });

  const expiresAt = new Date(Date.now() + ttl_minutes * 60 * 1000);
  const baseUrl = process.env.LANDING_QR_URL || "http://localhost:4321/qr";
  const items = [];

  try {
    for (let i = 0; i < count; i++) {
      const token = uid.sync(48);
      const tokenHash = await argon2.hash(token);

      const [r] = await pool.query(
        "INSERT INTO qr_tokens (token_hash, metadata, expires_at) VALUES (:hash, :meta, :exp)",
        { hash: tokenHash, meta: metadata ? JSON.stringify(metadata) : null, exp: expiresAt }
      );

      const url = `${baseUrl}?t=${encodeURIComponent(token)}`;
      let png = null;
      if (return_png) png = await QRCode.toDataURL(url, { margin: 1, scale: 6 });

      items.push({ id: r.insertId, url, ...(png ? { png } : {}) });
    }

    res.json({ ok: true, expires_at: expiresAt, items });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error generando QRs" });
  }
});

export default router;
