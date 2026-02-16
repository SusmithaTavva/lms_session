-- =====================================================
-- COURSE LIFECYCLE MIGRATION
-- Replaces binary status with 4-stage state machine
-- =====================================================

-- Step 1: Add new status column with ENUM type
DO $$ 
BEGIN
    -- Create ENUM type if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'course_status_enum') THEN
        CREATE TYPE course_status_enum AS ENUM ('draft', 'review', 'published', 'archived');
    END IF;
END $$;

-- Step 2: Add new status column (temporarily nullable)
ALTER TABLE courses 
ADD COLUMN IF NOT EXISTS new_status course_status_enum DEFAULT 'draft';

-- Step 3: Migrate existing data to new status column
UPDATE courses 
SET new_status = CASE  
    WHEN status = 'approved' THEN 'published'::course_status_enum
    WHEN status = 'pending' THEN 'review'::course_status_enum
    WHEN status = 'rejected' THEN 'draft'::course_status_enum
    WHEN status = 'draft' THEN 'draft'::course_status_enum
    ELSE 'draft'::course_status_enum
END
WHERE new_status IS NULL OR status IS NOT NULL;

-- Step 4: Drop old status column and rename new one
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'status' AND data_type != 'USER-DEFINED') THEN
        ALTER TABLE courses DROP COLUMN status;
    END IF;
END $$;

ALTER TABLE courses RENAME COLUMN new_status TO status;

-- Step 5: Set NOT NULL constraint and default
ALTER TABLE courses 
ALTER COLUMN status SET DEFAULT 'draft'::course_status_enum,
ALTER COLUMN status SET NOT NULL;

-- Step 6: Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);
CREATE INDEX IF NOT EXISTS idx_courses_instructor_status ON courses(instructor_id, status);

-- Step 7: Add timestamp columns for workflow tracking
ALTER TABLE courses 
ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS published_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP;

-- Verification query (optional - comment out in production)
-- SELECT status, COUNT(*) as count 
-- FROM courses 
-- GROUP BY status 
-- ORDER BY status;

COMMENT ON COLUMN courses.status IS 'Course lifecycle state: draft → review → published → archived';
COMMENT ON COLUMN courses.submitted_at IS 'Timestamp when course was submitted for review';
COMMENT ON COLUMN courses.published_at IS 'Timestamp when course was published';
COMMENT ON COLUMN courses.archived_at IS 'Timestamp when course was archived';
