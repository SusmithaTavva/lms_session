
import "dotenv/config";
import pool from '../db/postgres.js';

const addColumn = async () => {
    try {
        console.log("Checking for active_token column...");
        await pool.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS active_token TEXT;
        `);
        console.log("✅ success: active_token column added or already exists.");
    } catch (error) {
        console.error("❌ error adding column:", error);
    } finally {
        await pool.end();
        process.exit();
    }
};

addColumn();
