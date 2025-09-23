import { pool } from "../db.js";
import argon2 from "argon2";
import { parse } from "cookie";

export function requireAdmin(req, res, next) {
  const cookies = parse(req.headers.cookie || "");
  const ok = cookies.admin_sess === "1";
  if (!ok) return res.status(401).json({ error: "No autorizado" });
  next();
}

export async function verifyAdminCredentials(email, password) {
  const [rows] = await pool.query(
    "SELECT id, email, password_hash, is_active FROM admin_users WHERE email = :email LIMIT 1",
    { email }
  );
  const admin = rows[0];
  if (!admin || !admin.is_active) return null;

  // 👇 MySQL devuelve Buffer por VARBINARY; conviértelo a string PHC
  const hash =
    Buffer.isBuffer(admin.password_hash)
      ? admin.password_hash.toString()
      : String(admin.password_hash || "");

  if (!hash) return null;

  const valid = await argon2.verify(hash, password);
  return valid ? { id: admin.id, email: admin.email } : null;
}
