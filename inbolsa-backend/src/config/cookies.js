// src/config/cookies.js
// Base por defecto: LAX para que la cookie admin_sess viaje bien en same-site (4321->4000)
export const baseCookie = {
  httpOnly: true,   // admin_sess e inb_unlock (esta última la sobreescribimos a none abajo)
  sameSite: "lax",
  secure: false,    // en producción: true (HTTPS)
  path: "/",
};
