<?php
$env = getenv('APP_ENV') ?: 'prod';

if ($env === 'docker') {
  return [
    'db' => [
      'host' => 'db2',
      'port' => 3306,
      'name' => 'inbolsa2',
      'user' => 'inbolsa2',
      'pass' => 'inbolsa_pwd2',
      'charset' => 'utf8mb4'
    ],
    'cors_origin' => 'http://localhost:8088',
    'token_secret' => 'dev_pon_aqui_un_secret_largo_y_unico',
    'access_ttl_seconds' => 600
  ];
}

return [
  'db' => [
    'host' => 'localhost',
    'port' => 3306,
    'name' => 'inbolsa_db',   // iPage: pon tu DB real
    'user' => 'inbolsa_user', // iPage: pon tu usuario
    'pass' => 'inbolsa_pwd',  // iPage: pon tu password
    'charset' => 'utf8mb4'
  ],
  'cors_origin' => 'https://tu-dominio.com',
  'token_secret' => 'prod_pon_aqui_un_secret_muy_largo_y_unico',
  'access_ttl_seconds' => 600
];
