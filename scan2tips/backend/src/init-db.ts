import { pool } from './db';
import fs from 'fs';
import path from 'path';

const init = async () => {
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'sql/schema.sql'), 'utf8');
    const batches = sql.split(/\bGO\b/i).filter(s => s.trim());
    for (const batch of batches) {
      if (batch.trim()) await pool.request().query(batch);
    }
    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Database init failed:', err);
    process.exit(1);
  }
};
init();
