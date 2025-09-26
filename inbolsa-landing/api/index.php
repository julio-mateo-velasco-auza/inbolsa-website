<?php
// api/index.php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/qr.php';

$uri    = $_SERVER['REQUEST_URI'] ?? '/api';
$path   = parse_url($uri, PHP_URL_PATH) ?: '/api';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($path === '/api/health') { header('Content-Type: application/json'); echo json_encode(['ok'=>true]); exit; }

if ($path === '/api/auth/login'  && in_array($method,['POST','OPTIONS'])) { route_auth_login();  exit; }
if ($path === '/api/auth/logout' && in_array($method,['POST','OPTIONS'])) { route_auth_logout(); exit; }
if ($path === '/api/auth/me'     && in_array($method,['GET','OPTIONS']))  { route_auth_me();     exit; }

if ($path === '/api/qr'          && in_array($method,['POST','OPTIONS'])) { route_qr_create();   exit; }
if ($path === '/api/qr/validate' && in_array($method,['GET','OPTIONS']))  { route_qr_validate(); exit; }
if ($path === '/api/qr/list'     && in_array($method,['GET','OPTIONS']))  { route_qr_list();     exit; }
if ($path === '/api/qr/revoke'   && in_array($method,['POST','OPTIONS'])) { route_qr_revoke();   exit; }

/* NUEVO: resolver datos de acceso por token (para la landing privada) */
if ($path === '/api/access/payload' && in_array($method,['GET','OPTIONS'])) { route_access_payload(); exit; }

http_response_code(404);
header('Content-Type: application/json');
echo json_encode(['error'=>'Not Found']);
