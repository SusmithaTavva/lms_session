import pool from "../db/postgres.js";

export const addCourse = async (req, res) => {
  const {
    title,
    description,
    category,
    thumbnail_url,
    difficulty,
    status,
    validity_value,
    validity_unit,
    schedule_start_at,
    price_type,
    price_amount,
  } = req.body;

  const instructor_id = req.user.id;

  try {
    // ✅ CALCULATE expires_at IN JS (no Postgres interval issues)
    let expiresAt = null;

    if (validity_value && validity_unit) {
      const now = new Date();

      if (validity_unit === "days") {
        now.setDate(now.getDate() + Number(validity_value));
      } else if (validity_unit === "months") {
        now.setMonth(now.getMonth() + Number(validity_value));
      } else if (validity_unit === "years") {
        now.setFullYear(now.getFullYear() + Number(validity_value));
      }

      expiresAt = now;
    }

    const query = `
      INSERT INTO courses (
        instructor_id,
        title,
        description,
        category,
        thumbnail_url,
        difficulty,
        status,
        validity_value,
        validity_unit,
        expires_at,
        schedule_start_at,
        price_type,
        price_amount
      )
      VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13
      )
      RETURNING *
    `;

    const values = [
      instructor_id,                         // $1
      title,                                 // $2
      description,                           // $3
      category,                              // $4
      thumbnail_url || null,                 // $5
      difficulty || null,                    // $6
      'draft',                               // $7 - Always start as draft
      validity_value || null,                // $8
      validity_unit || null,                 // $9
      expiresAt,                             // $10 ✅ SIMPLE TIMESTAMP
      schedule_start_at || null,             // $11
      price_type,                  // $12
      price_type === "paid" ? price_amount : null, // $13
    ];

    const result = await pool.query(query, values);

    res.status(201).json({
      message: "Course created successfully",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("addCourse error:", error);
    res.status(400).json({ message: error.message });
  }
};

export const getInstructorCourses = async (req, res) => {
  try {
    const result = await pool.query(
      `
  SELECT
    c.courses_id,
    c.title,
    c.description,
    c.category,
    c.status,
    c.difficulty,
    c.created_at,
    COALESCE(
      json_agg(
        json_build_object(
          'module_id', m.module_id,
          'title', m.title,
          'type', m.type,
          'duration', m.duration_mins,
          'order', m.module_order,
          'content_url', m.content_url
        )
        ORDER BY m.module_order
      ) FILTER (WHERE m.module_id IS NOT NULL),
      '[]'
    ) AS modules
  FROM courses c
  LEFT JOIN modules m ON m.course_id = c.courses_id
  WHERE c.instructor_id = $1
  GROUP BY c.courses_id
  ORDER BY c.created_at DESC
  `,
      [req.user.id],
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("getInstructorCourses error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getPendingCourses = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, u.full_name AS instructor_name
       FROM courses c
       JOIN users u ON c.instructor_id = u.user_id
       WHERE c.status = 'review'
       ORDER BY c.created_at DESC`,
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("getPendingCourses error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const approveCourse = async (req, res) => {
  const { courseId } = req.params;
  const { status } = req.body; // approved | rejected

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({
      message: "Invalid status value",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE courses
       SET status = $1
       WHERE course_id = $2
       RETURNING *`,
      [status, courseId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json({
      message: `Course ${status} successfully`,
      course: result.rows[0],
    });
  } catch (error) {
    console.error("approveCourse error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getApprovedCourses = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, u.full_name AS instructor_name
       FROM courses c
       JOIN users u ON c.instructor_id = u.user_id
       WHERE c.status = 'published'
       ORDER BY c.created_at DESC`,
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("getApprovedCourses error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteCourse = async (req, res) => {
  const { courseId } = req.params;

  if (!courseId) {
    return res.status(400).json({ message: "courseId is required" });
  }

  try {
    /* 🔐 CHECK OWNERSHIP */
    const courseCheck = await pool.query(
      `
      SELECT courses_id
      FROM courses
      WHERE courses_id = $1 AND instructor_id = $2
      `,
      [courseId, req.user.id],
    );

    if (courseCheck.rows.length === 0) {
      return res.status(403).json({
        message: "You are not allowed to delete this course",
      });
    }

    /* 🧹 DELETE DEPENDENT DATA */
    await pool.query(`DELETE FROM modules WHERE course_id = $1`, [courseId]);

    await pool.query(`DELETE FROM course_assignments WHERE course_id = $1`, [
      courseId,
    ]);

    /* 🗑 DELETE COURSE */
    await pool.query(`DELETE FROM courses WHERE courses_id = $1`, [courseId]);

    res.status(200).json({
      message: "Course deleted successfully",
    });
  } catch (error) {
    console.error("deleteCourse error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getApprovedCoursesForInstructor = async (req, res) => {
  try {
    const instructorId = req.user.id;

    const result = await pool.query(
      `
      SELECT c.courses_id, c.title
      FROM courses c
      WHERE c.status = 'published'
        AND c.instructor_id = $1
      ORDER BY c.created_at DESC
      `,
      [instructorId],
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("getApprovedCoursesForInstructor error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getInstructorCourseStats = async (req, res) => {
  try {
    const instructorId = req.user.id;
    let { startDate, endDate } = req.query;
    
    // If no date filters provided, return all-time totals
    if (!startDate || !endDate) {
      const { rows } = await pool.query(
        `SELECT COUNT(*) AS total_courses FROM courses WHERE instructor_id = $1`,
        [instructorId]
      );
      return res.json({ 
        total_courses: Number(rows[0].total_courses),
        coursesChange: 0
      });
    }

    // Calculate previous period
    const start = new Date(startDate);
    const end = new Date(endDate);
    const durationMs = end - start;
    const prevEnd = new Date(start.getTime() - 86400000);
    const prevStart = new Date(prevEnd.getTime() - durationMs);
    const prevStartDate = prevStart.toISOString().slice(0, 10);
    const prevEndDate = prevEnd.toISOString().slice(0, 10);

    // Current period courses - with date casting
    const { rows } = await pool.query(
      `
      SELECT 
        COUNT(*) AS total_courses
      FROM courses
      WHERE instructor_id = $1
        AND created_at::date BETWEEN $2 AND $3
      `,
      [instructorId, startDate, endDate],
    );

    // Previous period courses - with date casting
    const prevResult = await pool.query(
      `
      SELECT 
        COUNT(*) AS total_courses
      FROM courses
      WHERE instructor_id = $1
        AND created_at::date BETWEEN $2 AND $3
      `,
      [instructorId, prevStartDate, prevEndDate],
    );

    const totalCourses = Number(rows[0].total_courses);
    const prevCourses = Number(prevResult.rows[0].total_courses);
    const coursesChange = prevCourses === 0 ? (totalCourses > 0 ? 100 : 0) : Math.round(((totalCourses - prevCourses) / prevCourses) * 100);

    res.json({ 
      total_courses: totalCourses,
      coursesChange 
    });
  } catch (err) {
    console.error("Instructor course stats error:", err);
    res.status(500).json({ message: "Failed to fetch course stats" });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const { courseId } = req.params;

    const { rows } = await pool.query(
      `
      SELECT
        c.courses_id,
        c.title,
        c.description,
        c.category,
        c.difficulty AS level,        -- 👈 FIX LEVEL
        c.created_at AS updatedAt, 

        json_build_object(            -- 👈 FIX INSTRUCTOR
          'name', u.full_name,
          'email', u.email
        ) AS instructor

      FROM courses c
      LEFT JOIN users u
        ON u.user_id = c.instructor_id

      WHERE c.courses_id = $1
      `,
      [courseId],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("getCourseById error:", err);
    res.status(500).json({ message: "Failed to fetch course" });
  }
};

export const exploreCourses = async (req, res) => {
  try {
    const studentId = req.user.id;

    const { rows } = await pool.query(
      `
      SELECT
        c.courses_id,
        c.title,
        c.description,
        c.category,
        c.difficulty,
        c.price_type,
        c.price_amount,
        c.schedule_start_at,
        c.thumbnail_url,
        u.full_name AS instructorName
      FROM courses c
      LEFT JOIN users u ON u.user_id = c.instructor_id
      WHERE c.status = 'published'
      AND c.courses_id NOT IN (
        SELECT course_id
        FROM student_courses
        WHERE student_id = $1
      )
      ORDER BY c.created_at DESC
      `,
      [studentId],
    );

    res.json(rows);
  } catch (err) {
    console.error("Explore courses error:", err);
    res.status(500).json({ message: "Failed to load explore courses" });
  }
};

// =====================================================
// COURSE LIFECYCLE STATE MACHINE ENDPOINTS
// =====================================================

/**
 * Submit course for review (Instructor only)
 * Transition: draft → review
 */
export const submitForReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    const instructorId = req.user.id;

    // Verify ownership and current status
    const courseCheck = await pool.query(
      `SELECT courses_id, status, title FROM courses 
       WHERE courses_id = $1 AND instructor_id = $2`,
      [courseId, instructorId]
    );

    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ 
        message: "Course not found or you don't have permission" 
      });
    }

    const course = courseCheck.rows[0];

    // Validate state transition
    if (course.status !== 'draft') {
      return res.status(400).json({ 
        message: `Cannot submit course in '${course.status}' status. Only draft courses can be submitted.` 
      });
    }

    // Check if course has at least one module
    const moduleCheck = await pool.query(
      `SELECT COUNT(*) as module_count FROM modules WHERE course_id = $1`,
      [courseId]
    );

    if (Number(moduleCheck.rows[0].module_count) === 0) {
      return res.status(400).json({ 
        message: "Course must have at least one module before submission" 
      });
    }

    // Update status to 'review'
    const result = await pool.query(
      `UPDATE courses 
       SET status = 'review', submitted_at = NOW()
       WHERE courses_id = $1
       RETURNING *`,
      [courseId]
    );

    res.status(200).json({
      message: "Course submitted for review successfully",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("submitForReview error:", error);
    res.status(500).json({ message: "Failed to submit course for review" });
  }
};

/**
 * Publish course (Admin only)
 * Transition: review → published
 */
export const publishCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    // Verify course exists and is in review status
    const courseCheck = await pool.query(
      `SELECT courses_id, status, title FROM courses WHERE courses_id = $1`,
      [courseId]
    );

    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    const course = courseCheck.rows[0];

    if (course.status !== 'review') {
      return res.status(400).json({ 
        message: `Cannot publish course in '${course.status}' status. Only courses under review can be published.` 
      });
    }

    // Update status to 'published'
    const result = await pool.query(
      `UPDATE courses 
       SET status = 'published', published_at = NOW()
       WHERE courses_id = $1
       RETURNING *`,
      [courseId]
    );

    res.status(200).json({
      message: "Course published successfully",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("publishCourse error:", error);
    res.status(500).json({ message: "Failed to publish course" });
  }
};

/**
 * Reject course (Admin only)
 * Transition: review → draft
 */
export const rejectCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { reason } = req.body; // Optional rejection reason

    // Verify course exists and is in review status
    const courseCheck = await pool.query(
      `SELECT courses_id, status, title FROM courses WHERE courses_id = $1`,
      [courseId]
    );

    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    const course = courseCheck.rows[0];

    if (course.status !== 'review') {
      return res.status(400).json({ 
        message: `Cannot reject course in '${course.status}' status. Only courses under review can be rejected.` 
      });
    }

    // Update status back to 'draft'
    const result = await pool.query(
      `UPDATE courses 
       SET status = 'draft', submitted_at = NULL
       WHERE courses_id = $1
       RETURNING *`,
      [courseId]
    );

    res.status(200).json({
      message: reason ? `Course rejected: ${reason}` : "Course rejected and returned to draft",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("rejectCourse error:", error);
    res.status(500).json({ message: "Failed to reject course" });
  }
};

/**
 * Archive course (Admin or Instructor)
 * Transition: published → archived
 */
export const archiveCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Verify course exists and ownership
    const courseCheck = await pool.query(
      `SELECT courses_id, status, instructor_id, title FROM courses WHERE courses_id = $1`,
      [courseId]
    );

    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    const course = courseCheck.rows[0];

    // Check permission (admin or course owner)
    if (userRole !== 'admin' && course.instructor_id !== userId) {
      return res.status(403).json({ 
        message: "You don't have permission to archive this course" 
      });
    }

    if (course.status !== 'published') {
      return res.status(400).json({ 
        message: `Cannot archive course in '${course.status}' status. Only published courses can be archived.` 
      });
    }

    // Update status to 'archived'
    const result = await pool.query(
      `UPDATE courses 
       SET status = 'archived', archived_at = NOW()
       WHERE courses_id = $1
       RETURNING *`,
      [courseId]
    );

    res.status(200).json({
      message: "Course archived successfully. It is now completely hidden from all users including enrolled students.",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("archiveCourse error:", error);
    res.status(500).json({ message: "Failed to archive course" });
  }
};

/**
 * Unarchive course (Admin/Instructor only)
 * Transition: archived → published
 */
export const unarchiveCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Verify course exists and ownership
    const courseCheck = await pool.query(
      `SELECT courses_id, status, instructor_id, title FROM courses WHERE courses_id = $1`,
      [courseId]
    );

    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    const course = courseCheck.rows[0];

    // Check permission (admin or course owner)
    if (userRole !== 'admin' && course.instructor_id !== userId) {
      return res.status(403).json({ 
        message: "You don't have permission to unarchive this course" 
      });
    }

    if (course.status !== 'archived') {
      return res.status(400).json({ 
        message: `Cannot unarchive course in '${course.status}' status. Only archived courses can be unarchived.` 
      });
    }

    // Update status back to 'published'
    const result = await pool.query(
      `UPDATE courses 
       SET status = 'published', published_at = NOW()
       WHERE courses_id = $1
       RETURNING *`,
      [courseId]
    );

    res.status(200).json({
      message: "Course unarchived successfully. It's now live in the marketplace.",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("unarchiveCourse error:", error);
    res.status(500).json({ message: "Failed to unarchive course" });
  }
};