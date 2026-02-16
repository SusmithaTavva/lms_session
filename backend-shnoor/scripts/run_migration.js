import pool from '../db/postgres.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  try {
    console.log('📊 Starting Course Lifecycle Migration...\n');

    // Read the SQL script
    const sqlPath = path.join(__dirname, 'migrate_course_lifecycle.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    // Execute the migration
    await pool.query(sql);

    console.log('✅ Migration completed successfully!\n');

    // Verify the migration
    const result = await pool.query(`
      SELECT status, COUNT(*) as count 
      FROM courses 
      GROUP BY status 
      ORDER BY status
    `);

    console.log('📈 Current course status distribution:');
    console.table(result.rows);

    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
