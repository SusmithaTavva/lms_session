# Bulk Instructor Upload Feature - Implementation Guide

## 📋 Overview

This feature allows admins to upload multiple instructors at once using a CSV file. The implementation includes comprehensive validation, error handling, and detailed reporting.

## 🚀 Features Implemented

### Backend (`backend-shnoor/`)

1. **Validation Utility** (`utils/csvValidator.js`)
   - Email format validation with RFC 5322 regex
   - Required field checks
   - Length constraints
   - Phone number format validation
   - Email normalization (lowercase)

2. **Bulk Upload Controller** (`controllers/user.controller.js`)
   - Transaction-based processing (all-or-nothing)
   - Batch duplicate email detection
   - Firebase user creation with rate limiting (500ms delay)
   - PostgreSQL record insertion
   - Email notifications for each instructor
   - Detailed error reporting per row

3. **CSV Upload Middleware** (`middlewares/uploadCsv.js`)
   - Multer configuration for CSV files
   - 5MB file size limit
   - File type validation
   - Temporary file storage with auto-cleanup

4. **Route** (`routes/users.routes.js`)
   - POST `/api/users/instructors/bulk`
   - Protected by: `firebaseAuth` → `attachUser` → `roleGuard('admin')`

### Frontend (`frontend-shnoor/src/pages/admin/BulkUploadInstructors/`)

1. **Upload Component**
   - Drag & drop CSV file upload
   - CSV template download button
   - Real-time file validation
   - Progress indicators
   - Detailed results display

2. **Navigation Integration**
   - Added to Admin sidebar menu
   - Route: `/admin/bulk-upload-instructors`

## 📁 CSV File Format

### Required Columns
```csv
fullName,email,subject,phone,bio
```

### Field Specifications

| Field | Type | Required | Validation | Example |
|-------|------|----------|------------|---------|
| `fullName` | String | ✅ Yes | 2-100 chars, letters/spaces/hyphens/apostrophes | "Dr. John Doe" |
| `email` | String | ✅ Yes | Valid email, max 255 chars, unique | "john.doe@example.com" |
| `subject` | String | ✅ Yes | 2-200 chars | "Mathematics & Statistics" |
| `phone` | String | ❌ No | 7-20 chars, optional E.164 format | "+1-555-0100" or "" |
| `bio` | String | ❌ No | Max 1000 chars | "PhD in Applied Math..." or "" |

### Example CSV

```csv
fullName,email,subject,phone,bio
"John Doe","john.doe@example.com","Mathematics & Statistics","+1-555-0100","PhD in Applied Mathematics"
"Jane Smith","jane.smith@company.com","Web Development","","Full-stack developer with 10 years experience"
"Dr. Ahmad Khan","ahmad@university.edu","Data Science","+44-20-1234-5678",""
```

## 🔒 Security & Validation

### Email Validation
- RFC 5322 compliant regex pattern
- Automatic lowercase normalization
- Duplicate detection across CSV and database

### Transaction Safety
- All database operations wrapped in PostgreSQL transaction
- Automatic rollback on any error
- Ensures data consistency

### Rate Limiting
- 500ms delay between Firebase API calls
- Prevents quota exhaustion
- Protects against API throttling

## 📊 Response Format

### Success Response (201)
```json
{
  "message": "Bulk upload completed",
  "summary": {
    "total": 10,
    "successful": 8,
    "failed": 2
  },
  "successful": [
    {
      "row": 2,
      "fullName": "John Doe",
      "email": "john.doe@example.com"
    }
  ],
  "errors": [
    {
      "row": 3,
      "error": "Email already exists in database",
      "data": {
        "fullName": "Jane Smith",
        "email": "jane@example.com"
      }
    }
  ]
}
```

### Error Response (400/500)
```json
{
  "message": "CSV validation failed",
  "errors": [
    {
      "row": 5,
      "error": "Invalid email format"
    }
  ]
}
```

## 🔄 Processing Flow

```
1. Admin uploads CSV file
   ↓
2. Multer validates file (type, size)
   ↓
3. CSV parsed and validated
   ↓
4. Batch duplicate email check
   ↓
5. BEGIN TRANSACTION
   ↓
6. For each row:
   - Create Firebase user
   - Insert into users table
   - Insert into instructor_profiles table
   - Send welcome email (non-blocking)
   - Wait 500ms (rate limit)
   ↓
7. COMMIT TRANSACTION
   ↓
8. Return detailed results
```

## 🧪 Testing Guide

### 1. Download Template
- Navigate to `/admin/bulk-upload-instructors`
- Click "Download CSV Template"

### 2. Prepare Test Data
Edit the template with test instructors:
```csv
fullName,email,subject,phone,bio
"Test Instructor 1","test1@example.com","React Development","",""
"Test Instructor 2","test2@example.com","Node.js","",""
```

### 3. Upload CSV
- Select the CSV file
- Click "Upload CSV"
- Wait for processing

### 4. Verify Results
- Check summary stats
- Review successful additions
- Check error details (if any)

### 5. Verify in Database
Check instructors were created:
```sql
SELECT * FROM users WHERE role = 'instructor' ORDER BY created_at DESC LIMIT 10;
SELECT * FROM instructor_profiles ORDER BY instructor_id DESC LIMIT 10;
```

### 6. Check Emails
Verify invitation emails were sent to the instructor addresses

## 🐛 Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Email already exists" | Duplicate email in DB | Use unique email addresses |
| "Invalid email format" | Malformed email | Check email format |
| "File size too large" | CSV > 5MB | Split into smaller files |
| "Invalid file type" | Not a CSV file | Ensure file has .csv extension |
| "Missing required field" | Empty fullName/email/subject | Fill all required fields |

## 📝 Database Schema

### `users` Table Fields (Auto-Generated)
- `user_id` - Auto-increment UUID/SERIAL
- `role` - Set to 'instructor'
- `status` - Set to 'active'
- `created_at` - Timestamp NOW()
- `updated_at` - Timestamp NOW()

### `instructor_profiles` Table Fields
- `instructor_id` - References users.user_id
- `subject` - From CSV
- `phone` - From CSV (nullable)
- `bio` - From CSV (nullable)

## 🔐 Authentication

Firebase users are created **without passwords**. Instructors must:
1. Receive invitation email
2. Use "Forgot Password" or email link to set password
3. Login with their email

## 📧 Email Notifications

Each successfully added instructor receives:
- **From:** LMS-SHNOOR@lms.shnoor.com
- **Subject:** "You've been invited as an Instructor"
- **Content:** Welcome message with login link

Email sending is **non-blocking** - failures don't affect the upload process.

## 🚀 Deployment Checklist

- [ ] Install multer: `npm install multer`
- [ ] Ensure `uploads/` directory exists (auto-created)
- [ ] Configure Resend API key in .env
- [ ] Test with small CSV (2-3 rows)
- [ ] Test with duplicate emails
- [ ] Test with invalid data
- [ ] Verify transaction rollback
- [ ] Check email delivery
- [ ] Monitor Firebase quota

## 📈 Performance Considerations

- **Rate Limiting:** 500ms per instructor (avoid Firebase throttling)
- **Batch Size:** Recommended max 100 instructors per upload
- **Memory:** CSV parsed in-memory (5MB limit)
- **Transaction Timeout:** May need adjustment for very large batches

## 🔧 Configuration

### Backend `.env`
```env
RESEND_API_KEY=your_resend_api_key
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_PRIVATE_KEY=your_private_key
```

### File Upload Limits
```javascript
// middlewares/uploadCsv.js
limits: { fileSize: 5 * 1024 * 1024 } // 5MB
```

## 📞 Support

For issues or questions:
1. Check error messages in response
2. Review validation rules
3. Verify CSV format matches template
4. Check backend logs for detailed errors

---

**Built with:** Node.js, Express, Multer, Papa Parse, Firebase Admin SDK, PostgreSQL, React, Tailwind CSS
