import pool from "../db/postgres.js";

async function checkUsers() {
  try {
    const result = await pool.query(`
      SELECT role, status, COUNT(*) as count 
      FROM users 
      GROUP BY role, status 
      ORDER BY role, status
    `);
    
    console.log('\n=== User counts by role and status ===');
    console.table(result.rows);
    
    const allUsers = await pool.query(`
      SELECT user_id, full_name, email, role, status, created_at 
      FROM users 
      ORDER BY created_at DESC
    `);
    
    console.log('\n=== All users ===');
    console.table(allUsers.rows);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkUsers();
