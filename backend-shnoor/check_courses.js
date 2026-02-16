import pool from "./db/postgres.js";

async function checkCourses() {
  try {
    const result = await pool.query(`
      SELECT COUNT(*) as total_courses FROM courses;
    `);
    console.log("Total courses:", result.rows[0].total_courses);
    
    const courses = await pool.query(`
      SELECT courses_id, title, status, instructor_id, created_at 
      FROM courses 
      ORDER BY created_at DESC 
      LIMIT 20;
    `);
    
    console.log("\nCourses:");
    courses.rows.forEach((course, idx) => {
      console.log(`${idx + 1}. [${course.status}] ${course.title} (ID: ${course.courses_id})`);
    });
    
    await pool.end();
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

checkCourses();
