import pool from "../db/postgres.js";

export const getDashboardStats = async (req, res) => {
  try {
    let { startDate, endDate } = req.query;
    
    // If no date filters provided, return all-time totals
    if (!startDate || !endDate) {
      const studentsResult = await pool.query(
        `SELECT COUNT(*) FROM users WHERE role IN ('student', 'user', 'learner')`
      );
      const instructorsResult = await pool.query(
        `SELECT COUNT(*) FROM users WHERE role IN ('instructor', 'company')`
      );
      const pendingCoursesResult = await pool.query(
        `SELECT COUNT(*) FROM courses WHERE status = 'review'`
      );
      
      // Count certificates - Always 0 for now as certificates aren't issued yet
      const certificates = 0;

      return res.status(200).json({
        totalStudents: Number(studentsResult.rows[0].count),
        totalInstructors: Number(instructorsResult.rows[0].count),
        pendingCourses: Number(pendingCoursesResult.rows[0].count),
        certificates,
        studentsChange: 0,
        instructorsChange: 0,
        pendingCoursesChange: 0,
        startDate: null,
        endDate: null
      });
    }

    // Calculate previous period (same duration) for change percentages
    const start = new Date(startDate);
    const end = new Date(endDate);
    const durationMs = end - start;
    const prevEnd = new Date(start.getTime() - 86400000); // 1 day before start
    const prevStart = new Date(prevEnd.getTime() - durationMs);
    const prevStartDate = prevStart.toISOString().slice(0, 10);
    const prevEndDate = prevEnd.toISOString().slice(0, 10);

    // Current period - Students created in this period
    const studentsResult = await pool.query(
      `SELECT COUNT(*) FROM users WHERE role IN ('student', 'user', 'learner') AND created_at::date BETWEEN $1 AND $2`,
      [startDate, endDate]
    );
    // Previous period - Students created in previous period
    const prevStudentsResult = await pool.query(
      `SELECT COUNT(*) FROM users WHERE role IN ('student', 'user', 'learner') AND created_at::date BETWEEN $1 AND $2`,
      [prevStartDate, prevEndDate]
    );

    // Current period - Instructors created in this period
    const instructorsResult = await pool.query(
      `SELECT COUNT(*) FROM users WHERE role IN ('instructor', 'company') AND created_at::date BETWEEN $1 AND $2`,
      [startDate, endDate]
    );
    // Previous period - Instructors created in previous period
    const prevInstructorsResult = await pool.query(
      `SELECT COUNT(*) FROM users WHERE role IN ('instructor', 'company') AND created_at::date BETWEEN $1 AND $2`,
      [prevStartDate, prevEndDate]
    );

    // Current period - Pending courses
    const pendingCoursesResult = await pool.query(
      `SELECT COUNT(*) FROM courses WHERE status = 'review' AND created_at::date BETWEEN $1 AND $2`,
      [startDate, endDate]
    );
    // Previous period - Pending courses
    const prevPendingCoursesResult = await pool.query(
      `SELECT COUNT(*) FROM courses WHERE status = 'review' AND created_at::date BETWEEN $1 AND $2`,
      [prevStartDate, prevEndDate]
    );

    // Calculate percentage changes
    const calculateChange = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    const totalStudents = Number(studentsResult.rows[0].count);
    const prevStudents = Number(prevStudentsResult.rows[0].count);
    const totalInstructors = Number(instructorsResult.rows[0].count);
    const prevInstructors = Number(prevInstructorsResult.rows[0].count);
    const pendingCourses = Number(pendingCoursesResult.rows[0].count);
    const prevPendingCourses = Number(prevPendingCoursesResult.rows[0].count);

    // Certificates - Always 0 for now as certificates aren't issued yet
    const certificates = 0;

    res.status(200).json({
      totalStudents,
      totalInstructors,
      pendingCourses,
      certificates,
      studentsChange: calculateChange(totalStudents, prevStudents),
      instructorsChange: calculateChange(totalInstructors, prevInstructors),
      pendingCoursesChange: calculateChange(pendingCourses, prevPendingCourses),
      startDate,
      endDate
    });
  } catch (error) {
    console.error("Admin dashboard stats error:", error);
    res.status(500).json({ message: "Failed to load dashboard stats" });
  }
};

export const getAllStudents = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT user_id, full_name AS name, email
FROM users
WHERE role IN ('student', 'user')
ORDER BY created_at DESC;
`,
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({ message: "Failed to fetch students" });
  }
};

export const assignCourses = async (req, res) => {
  const { studentIds, courseIds } = req.body;

  if (!studentIds?.length || !courseIds?.length) {
    return res.status(400).json({
      message: "studentIds and courseIds are required",
    });
  }

  try {
    const values = [];
    const placeholders = [];
    let index = 1;

    for (const studentId of studentIds) {
      for (const courseId of courseIds) {
        values.push(studentId, courseId);
        placeholders.push(`($${index}, $${index + 1})`);
        index += 2;
      }
    }

    const query = `
      INSERT INTO course_assignments (student_id, course_id)
      VALUES ${placeholders.join(",")}
      ON CONFLICT DO NOTHING
    `;

    await pool.query(query, values);

    res.status(200).json({
      message: "Courses assigned successfully",
    });
  } catch (error) {
    console.error("Assign courses error:", error);
    res.status(500).json({ message: "Failed to assign courses" });
  }
};

export const updateCourseStatus = async (req, res) => {
  const { courses_id } = req.params;
  const { status } = req.body;

  const allowedStatuses = ["draft", "review", "published", "archived"];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid status value",
    });
  }

  try {
    // ✅ Check if course exists
    const courseCheck = await pool.query(
      `SELECT courses_id FROM courses WHERE courses_id = $1`,
      [courses_id],
    );

    if (courseCheck.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    // ✅ Update course status
    const result = await pool.query(
      `UPDATE courses
       SET status = $1
       WHERE courses_id = $2
       RETURNING courses_id, title, status`,
      [status, courses_id],
    );

    res.status(200).json({
      message: `Course ${status} successfully`,
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Update course status error:", error);
    res.status(500).json({
      message: "Failed to update course status",
    });
  }
};

export const getCoursesByStatus = async (req, res) => {
  const { status } = req.query;

  // If no status provided, return all courses
  if (!status) {
    try {
      const result = await pool.query(
        `
        SELECT
          c.courses_id,
          c.title,
          c.description,
          c.category,
          c.status,
          c.created_at,
          u.full_name AS instructor_name
        FROM courses c
        JOIN users u ON c.instructor_id = u.user_id
        ORDER BY c.created_at DESC
        `
      );

      console.log(`📊 Fetched ${result.rows.length} courses (all statuses)`);
      return res.status(200).json({
        courses: result.rows,
      });
    } catch (error) {
      console.error("getCoursesByStatus error:", error);
      return res.status(500).json({ message: "Failed to fetch courses" });
    }
  }

  const allowedStatuses = ["draft", "review", "published", "archived"];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid status",
    });
  }

  try {
    const result = await pool.query(
      `
      SELECT
        c.courses_id,
        c.title,
        c.description,
        c.category,
        c.status,
        c.created_at,
        u.full_name AS instructor_name
      FROM courses c
      JOIN users u ON c.instructor_id = u.user_id
      WHERE c.status = $1
      ORDER BY c.created_at DESC
      `,
      [status],
    );

    console.log(`📊 Fetched ${result.rows.length} courses with status="${status}"`);
    res.status(200).json({
      courses: result.rows,
    });
  } catch (error) {
    console.error("getCoursesByStatus error:", error);
    res.status(500).json({ message: "Failed to fetch courses" });
  }
};

export const getPendingCourses = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
  c.courses_id,
  c.title,
  c.description,
  c.category,
  c.status,
  c.created_at,
  u.full_name AS instructor_name
FROM courses c
JOIN users u ON c.instructor_id = u.user_id
WHERE c.status = 'review'
ORDER BY c.created_at DESC`,
    );

    res.status(200).json({
      courses: result.rows,
    });
  } catch (error) {
    console.error("Get pending courses error:", error);
    res.status(500).json({
      message: "Failed to fetch pending courses",
    });
  }
};

export const approveUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `SELECT role, status FROM users WHERE user_id = $1`,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const user = result.rows[0];

    if (user.role === "admin") {
      return res.status(403).json({
        message: "Admin accounts cannot be approved here",
      });
    }

    if (user.status === "active") {
      return res.status(400).json({
        message: "User is already approved",
      });
    }

    if (user.status === "blocked" || user.status === "rejected") {
      return res.status(400).json({
        message: "User cannot be approved",
      });
    }

    const updatedUser = await pool.query(
      `UPDATE users
       SET status = 'active'
       WHERE user_id = $1
       RETURNING user_id, role, status`,
      [userId],
    );

    res.json({
      message: "User approved successfully",
      user: updatedUser.rows[0],
    });
  } catch (error) {
    console.error("approveUser error:", error);
    res.status(500).json({
      message: "Failed to approve user",
    });
  }
};

export const getPendingUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         user_id,
         full_name,
         email,
         role,
         status,
         created_at
       FROM users
       WHERE status = 'pending'
       ORDER BY created_at DESC`,
    );

    res.json({
      users: result.rows,
    });
  } catch (error) {
    console.error("getPendingUsers error:", error);
    res.status(500).json({
      message: "Failed to fetch pending users",
    });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body; // 'active' | 'blocked'

    if (!["active", "blocked"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const result = await pool.query(
      `
      UPDATE users
      SET status = $1
      WHERE user_id = $2
      `,
      [status, userId],
    );
    
    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({ message: `User ${status} successfully` });
  } catch (err) {
    console.error("updateUserStatus error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
