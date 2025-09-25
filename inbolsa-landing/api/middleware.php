<?php
$secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');

session_set_cookie_params([
  'lifetime' => 0,
  'path'     => '/',
  'domain'   => '',
  'secure'   => $secure,
  'httponly' => true,
  'samesite' => 'Lax'
]);

if (session_status() === PHP_SESSION_NONE) {
  session_start();
}

if (!isset($_COOKIE[session_name()])) {
  setcookie(session_name(), session_id(), [
    'expires'  => 0,
    'path'     => '/',
    'secure'   => $secure,
    'httponly' => true,
    'samesite' => 'Lax'
  ]);
}

function json_response($data, $code = 200) {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($data);
  exit;
}

function cors_headers() {
  $cfg = require __DIR__ . '/config.php';
  header('Access-Control-Allow-Origin: ' . $cfg['cors_origin']);
  header('Vary: Origin');
  header('Access-Control-Allow-Credentials: true');
  header('Access-Control-Allow-Headers: Content-Type, Authorization');
  header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
}

function preflight_if_options() {
  if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    cors_headers();
    http_response_code(204);
    exit;
  }
}

function require_admin() {
  if (empty($_SESSION['admin_id'])) {
    json_response(['error' => 'No autorizado'], 401);
  }
}

function hmac_sign($payload) {
  $cfg = require __DIR__ . '/config.php';
  $data = base64_encode(json_encode($payload));
  $sig  = hash_hmac('sha256', $data, $cfg['token_secret']);
  return $data . '.' . $sig;
}

function hmac_verify($token) {
  $cfg = require __DIR__ . '/config.php';
  $parts = explode('.', $token);
  if (count($parts) !== 2) return null;
  [$data, $sig] = $parts;
  $calc = hash_hmac('sha256', $data, $cfg['token_secret']);
  if (!hash_equals($sig, $calc)) return null;
  $payload = json_decode(base64_decode($data), true);
  if (!$payload) return null;
  if (!empty($payload['exp']) && time() > $payload['exp']) return null;
  return $payload;
}
