import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { pool } from './database';

dotenv.config();

const runSeed = async (): Promise<void> => {
  const schemaPath = path.resolve(__dirname, '../../schema.sql');
  const seedPath = path.resolve(__dirname, '../../seed.sql');

  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
  const seedSql = fs.readFileSync(seedPath, 'utf-8');

  try {
    await pool.query(schemaSql);
    await pool.query(seedSql);
    console.log('Database schema applied and sample seed data inserted successfully.');
  } finally {
    await pool.end();
  }
};

runSeed().catch((err) => {
  console.error('Failed to seed database:', err);
  process.exit(1);
});
