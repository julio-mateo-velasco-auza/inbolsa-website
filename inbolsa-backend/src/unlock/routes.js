// src/unlock/routes.js
import { Router } from "express";

const router = Router();

/** GET /unlock/status */
router.get("/status", (req, res) => {
  const unlocked = req.cookies?.inb_unlock === "1";
  res.json({ ok: true, unlocked });
});

/** GET /unlock/context */
router.get("/context", (req, res) => {
  const unlocked = req.cookies?.inb_unlock === "1";
  let products = [];
  try {
    products = JSON.parse(req.cookies?.inb_products || "[]");
    if (!Array.isArray(products)) products = [];
  } catch {
    products = [];
  }
  res.json({ ok: true, unlocked, products });
});

export default router;
