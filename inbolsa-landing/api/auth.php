<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/middleware.php';

function route_auth_login() {
  cors_headers();
  preflight_if_options();

  $input = json_decode(file_get_contents('php://input'), true) ?? [];
  $email = filter_var($input['email'] ?? '', FILTER_VALIDATE_EMAIL);
  $pass  = (string)($input['password'] ?? '');

  if (!$email || strlen($pass) < 6) {
    json_response(['error' => 'Datos inválidos'], 400);
  }

  $pdo = db_conn();
  $stmt = $pdo->prepare('SELECT id, password_hash FROM admin_users WHERE email = ? LIMIT 1');
  $stmt->execute([$email]);
  $row = $stmt->fetch();

  if (!$row || !password_verify($pass, $row['password_hash'])) {
    json_response(['error' => 'Credenciales inválidas'], 401);
  }

  $_SESSION['admin_id'] = (int)$row['id'];
  $_SESSION['admin_email'] = $email;

  json_response(['ok' => true]);
}

function route_auth_logout() {
  cors_headers();
  preflight_if_options();
  session_destroy();
  json_response(['ok' => true]);
}

function route_auth_me() {
  cors_headers();
  preflight_if_options();
  json_response([
    'authenticated' => !empty($_SESSION['admin_id']),
    'admin_id' => $_SESSION['admin_id'] ?? null,
    'admin_email' => $_SESSION['admin_email'] ?? null,
    'session_id' => session_id()
  ]);
}
