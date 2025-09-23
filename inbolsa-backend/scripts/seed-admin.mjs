import 'dotenv/config';
import mysql from 'mysql2/promise';
import argon2 from 'argon2';

async function main() {
  const email = process.argv[2];
  const password = process.argv[3];
  if (!email || !password) {
    console.error('Uso: npm run seed:admin -- <email> <password>');
    process.exit(1);
  }

  const pool = await mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    namedPlaceholders: true
  });

  const hash = await argon2.hash(password);

  const [existing] = await pool.query(
    'SELECT id FROM admin_users WHERE email = :email LIMIT 1',
    { email }
  );
  if (existing.length) {
    await pool.query(
      'UPDATE admin_users SET password_hash=:hash WHERE email=:email',
      { hash, email }
    );
    console.log('Admin actualizado:', email);
  } else {
    await pool.query(
      'INSERT INTO admin_users (email, password_hash) VALUES (:email, :hash)',
      { email, hash }
    );
    console.log('Admin creado:', email);
  }
  await pool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
