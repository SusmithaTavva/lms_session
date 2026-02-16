# ✅ Team Integration Checklist

**Repository:** LMS Session  
**Date:** February 16, 2026  
**Purpose:** Step-by-step integration guide for team members

---

## 🎯 Pre-Integration Review

### Documents to Read (Pick based on your role)

**For Everyone:**
- [ ] `CHANGES_SUMMARY.md` - Quick 5-minute overview

**For Backend Developers:**
- [ ] `FILES_CHANGED.md` - All backend file changes
- [ ] `COURSE_LIFECYCLE_IMPLEMENTATION.md` - Course workflow details

**For Frontend Developers:**
- [ ] `FILES_CHANGED.md` - All frontend file changes
- [ ] `FEATURES_DOCUMENTATION.md` - UI/UX changes

**For Database Admins:**
- [ ] `backend-shnoor/scripts/migrate_course_lifecycle.sql` - Migration script
- [ ] `INTEGRATION_GUIDE.md` - Database section

**For Project Managers:**
- [ ] `INTEGRATION_GUIDE.md` - Complete feature overview

---

## 📥 Step 1: Pull Code

```bash
# Pull latest changes
git pull origin master

# Or clone fresh
git clone <your-repo-url>
cd lms_session
```

**Verify you have these new files:**
```bash
ls INTEGRATION_GUIDE.md
ls CHANGES_SUMMARY.md
ls FILES_CHANGED.md
ls instructor_sample.csv
ls backend-shnoor/scripts/migrate_course_lifecycle.sql
```

---

## 📦 Step 2: Install Dependencies

### Backend
```bash
cd backend-shnoor
npm install
```

**Expected new packages:**
- `csv-parser` - CSV file parsing
- `multer` - File uploads

**Verify installation:**
```bash
npm list csv-parser multer
```

### Frontend
```bash
cd frontend-shnoor
npm install
```

**Expected new packages:**
- `papaparse` - CSV parsing

**Verify installation:**
```bash
npm list papaparse
```

---

## 🗄️ Step 3: Database Migration (CRITICAL)

### Option A: Automated Migration (Recommended)

```bash
cd backend-shnoor
node scripts/run_migration.js
```

**Expected output:**
```
✅ Connected to database
✅ Running course lifecycle migration...
✅ Migration completed successfully
✅ Verification: X courses migrated
```

### Option B: Manual Migration

```bash
# Connect to PostgreSQL
psql -U your_user -d your_database

# Run migration
\i backend-shnoor/scripts/migrate_course_lifecycle.sql
```

### Verification Queries

**Check new columns exist:**
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'courses' 
  AND column_name IN ('status', 'submitted_at', 'published_at', 'archived_at');
```

**Expected result:**
```
    column_name   |     data_type
------------------+-------------------
 status           | USER-DEFINED (enum)
 submitted_at     | timestamp
 published_at     | timestamp
 archived_at      | timestamp
```

**Check status values:**
```sql
SELECT status, COUNT(*) as count 
FROM courses 
GROUP BY status 
ORDER BY status;
```

**Expected result:**
```
  status    | count
------------+-------
 draft      |   X
 review     |   X
 published  |   X
 archived   |   0
```

**Check enum type:**
```sql
SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = 'course_status_enum'::regtype 
ORDER BY enumsortorder;
```

**Expected result:**
```
 enumlabel
-----------
 draft
 review
 published
 archived
```

---

## 🔧 Step 4: Environment Variables

### Check .env file has required variables

**Backend (.env in backend-shnoor/):**
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/lms_db

# Firebase
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id

# Email
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# Server
PORT=5000
```

**Frontend (.env in frontend-shnoor/):**
```env
VITE_API_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
```

---

## 🚀 Step 5: Start Servers

### Terminal 1 - Backend
```bash
cd backend-shnoor
npm start
# or
nodemon app.js
```

**Expected output:**
```
Server running on port 5000
Connected to PostgreSQL database
```

### Terminal 2 - Frontend
```bash
cd frontend-shnoor
npm run dev
```

**Expected output:**
```
VITE v4.x.x ready in XXX ms
Local: http://localhost:5173/
```

---

## 🧪 Step 6: Testing (Critical)

### Test 1: Login & Basic Navigation
- [ ] Login as instructor
- [ ] Navigate to "My Courses"
- [ ] UI loads without errors

### Test 2: Course Lifecycle
- [ ] Create new course → Status shows "Draft"
- [ ] Submit for review → Status changes to "In Review"
- [ ] Login as admin
- [ ] Approve course → Status changes to "Published"
- [ ] Login as instructor
- [ ] Archive course → Status changes to "Archived"
- [ ] Unarchive course → Status back to "Published"

### Test 3: Delete Functionality (⭐ Latest Feature)
- [ ] Delete a **Draft** course → Confirm it works
- [ ] Delete a **Review** course → Confirm it works
- [ ] Delete a **Published** course → Confirm it works
- [ ] Delete an **Archived** course → Confirm it works
- [ ] Verify confirmation dialog appears each time
- [ ] Verify course is removed from list after deletion

### Test 4: Bulk Upload - Instructors
- [ ] Login as admin
- [ ] Navigate to "Bulk Upload Instructors"
- [ ] Download sample CSV template
- [ ] Fill with 2-3 test instructors
- [ ] Upload CSV file
- [ ] Verify success message
- [ ] Check instructors appear in system
- [ ] Verify welcome emails sent

### Test 5: Bulk Upload - Error Handling
- [ ] Upload CSV with invalid email → Should show error
- [ ] Upload CSV with missing fields → Should show error
- [ ] Upload CSV with duplicate emails → Should show error
- [ ] Verify detailed error messages display

### Test 6: Analytics & Date Filtering
- [ ] Login as admin → Go to Dashboard
- [ ] Select "Last 7 days" → Verify metrics update
- [ ] Select "Last 30 days" → Verify metrics update
- [ ] Select custom date range → Verify metrics update
- [ ] Login as instructor → Test same on instructor dashboard

### Test 7: Student Management
- [ ] Login as admin
- [ ] Navigate to "Add Students"
- [ ] Create a single student → Verify success
- [ ] Update student info → Verify changes saved
- [ ] Delete student → Verify removal
- [ ] Bulk upload students via CSV → Verify success

---

## 🔍 Step 7: Verification Checklist

### Backend API Endpoints
Test these endpoints using Postman/curl:

```bash
# Get instructor courses
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/courses/instructor

# Submit course for review
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/courses/1/submit-review

# Bulk upload instructors
curl -X POST \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -F "file=@instructor_sample.csv" \
  http://localhost:5000/api/users/instructors/bulk

# Get students
curl -H "Authorization: Bearer ADMIN_TOKEN" \
  http://localhost:5000/api/users/students
```

### Database Verification
```sql
-- Check course lifecycle is working
SELECT courses_id, title, status, submitted_at, published_at 
FROM courses 
ORDER BY created_at DESC 
LIMIT 5;

-- Check new instructors from bulk upload
SELECT user_id, name, email, role 
FROM users 
WHERE role = 'instructor' 
ORDER BY created_at DESC 
LIMIT 5;
```

### Frontend Verification
- [ ] No console errors in browser
- [ ] All navigation links work
- [ ] Delete buttons visible on all courses
- [ ] Status badges display correctly (Draft/Review/Published/Archived)
- [ ] Date pickers work without errors
- [ ] CSV upload interface functional
- [ ] Forms submit successfully

---

## ⚠️ Common Issues & Solutions

### Issue 1: Migration Fails
**Error:** `relation "courses" does not exist`
```bash
# Solution: Create courses table first
# Check if table exists:
psql -d your_db -c "\dt courses"

# If missing, restore from backup or create manually
```

### Issue 2: Enum Already Exists
**Error:** `type "course_status_enum" already exists`
```bash
# Solution: Migration handles this with IF NOT EXISTS
# If still fails, drop and recreate:
DROP TYPE course_status_enum CASCADE;
# Then run migration again
```

### Issue 3: CSV Upload Fails
**Error:** `File validation failed`
```bash
# Solutions:
1. Check file size < 5MB
2. Verify CSV format (comma-separated, UTF-8)
3. Ensure headers: name,email,department,phone
4. Remove empty rows
```

### Issue 4: Delete Button Not Showing
```bash
# Solutions:
1. Clear browser cache (Ctrl + Shift + R)
2. Verify user is course owner
3. Check console for JavaScript errors
4. Re-pull frontend code and rebuild
```

### Issue 5: Analytics Not Loading
```bash
# Solutions:
1. Check date format in API request (YYYY-MM-DD)
2. Verify PostgreSQL date functions work
3. Check browser console for errors
4. Verify backend API responds correctly
```

---

## 📊 Step 8: Smoke Test Production (If Deploying)

Before deploying to production:

- [ ] Backup production database
- [ ] Run migration on staging first
- [ ] Test all critical features on staging
- [ ] Verify no data loss after migration
- [ ] Test rollback procedure
- [ ] Deploy backend first, then frontend
- [ ] Monitor error logs for 24 hours
- [ ] Have rollback plan ready

---

## 🎉 Success Criteria

You've successfully integrated when:

✅ Database migration completed without errors  
✅ All new dependencies installed  
✅ Backend server starts without errors  
✅ Frontend loads without console errors  
✅ **Can delete courses in all statuses (Draft/Review/Published/Archived)**  
✅ Course lifecycle transitions work (Draft → Review → Published → Archived)  
✅ Bulk upload accepts valid CSV and rejects invalid  
✅ Analytics dashboard shows correct metrics  
✅ Student management CRUD operations work  
✅ No regression in existing features  

---

## 📞 Support

### If You Get Stuck:

1. **Check error logs:**
   - Backend: Terminal where `npm start` is running
   - Frontend: Browser console (F12)
   - Database: PostgreSQL logs

2. **Review documentation:**
   - `INTEGRATION_GUIDE.md` - Full details
   - `FILES_CHANGED.md` - What changed where
   - `CHANGES_SUMMARY.md` - Quick overview

3. **Run diagnostic scripts:**
   ```bash
   node backend-shnoor/check_courses.js
   node backend-shnoor/scripts/check_users.js
   ```

4. **Database debugging:**
   ```sql
   -- Check what's in courses table
   SELECT * FROM courses LIMIT 5;
   
   -- Check enum type
   SELECT enumlabel FROM pg_enum WHERE enumtypid = 'course_status_enum'::regtype;
   
   -- Check recent changes
   SELECT * FROM courses ORDER BY created_at DESC LIMIT 10;
   ```

5. **Contact developer** with:
   - Error message (full stack trace)
   - What you were doing when it failed
   - Your environment (OS, Node version, PostgreSQL version)
   - Screenshot if UI-related

---

## 🚦 Status Tracking

Use this to track your integration progress:

```
Team Member: _________________
Date Started: _______________
Date Completed: _____________

☐ Code pulled
☐ Dependencies installed (backend)
☐ Dependencies installed (frontend)
☐ Database migration completed
☐ Environment variables configured
☐ Backend server running
☐ Frontend server running
☐ All tests passed
☐ Production ready

Notes:
_________________________________
_________________________________
_________________________________
```

---

## 📋 Quick Reference

### New Features
1. ⭐ Delete courses in any status
2. Course lifecycle (4 stages)
3. Bulk CSV uploads
4. Date-filtered analytics
5. Student management

### Files Changed
- Backend: 24 files
- Frontend: 16 files
- Database: 1 migration

### New Dependencies
- Backend: `csv-parser`, `multer`
- Frontend: `papaparse`

### Critical Scripts
- `node scripts/run_migration.js` - Run DB migration

### New Routes
- Courses: 6 new endpoints
- Users: 6 new endpoints

---

**Last Updated:** February 16, 2026  
**Integration Time Estimate:** 30-60 minutes  
**Difficulty:** Medium  

Good luck! 🚀
