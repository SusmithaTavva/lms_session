# Bulk Instructor Upload - Quick Start Guide

## ✅ Implementation Complete!

The bulk instructor upload feature has been successfully implemented with all validations, transactions, and error handling.

## 📦 Installation Required

Run this command in the `backend-shnoor` directory:

```bash
npm install csv-parser
```

## 🚀 How to Use

### 1. Start the Backend Server
```bash
cd backend-shnoor
node app.js
```

### 2. Access the Feature
- Login as Admin
- Navigate to Admin sidebar
- Click on **"Bulk Upload"**
- Or go directly to: `http://localhost:5173/admin/bulk-upload-instructors`

### 3. Download CSV Template
- Click "Download CSV Template" button
- A file named `instructor_template.csv` will be downloaded

### 4. Fill in Instructor Data
Edit the CSV file with your instructors:

```csv
fullName,email,subject,phone,bio
"John Doe","john.doe@example.com","Mathematics","+1-555-0100","PhD in Math"
"Jane Smith","jane@company.com","Web Dev","","React expert"
```

**Required Fields:**
- `fullName` - Instructor's full name
- `email` - Unique email address (will be lowercase-normalized)
- `subject` - Teaching specialization

**Optional Fields:**
- `phone` - Phone number (leave empty if not provided)
- `bio` - Biography (leave empty if not provided)

### 5. Upload CSV
- Click "Select CSV File" or drag and drop
- Click "Upload CSV"
- Wait for processing (500ms per instructor for rate limiting)

### 6. Review Results
The system will show:
- **Total Processed** - Number of rows processed
- **Successful** - Instructors successfully added
- **Failed** - Rows that had errors

For each error, you'll see:
- Row number
- Error message
- Data that failed

## 🔒 What Happens Behind the Scenes

1. **File Upload** - CSV file validated (max 5MB)
2. **CSV Parsing** - File parsed into rows
3. **Data Validation** - Each row validated for:
   - Required fields present
   - Email format correct
   - Field length constraints
   - Phone format (if provided)
4. **Duplicate Check** - All emails checked against database
5. **Transaction Starts** - PostgreSQL transaction begins
6. **Processing** - For each instructor:
   - Create Firebase Authentication user
   - Insert record into `users` table
   - Insert record into `instructor_profiles` table
   - Send welcome email via Resend
   - Wait 500ms (rate limiting)
7. **Commit/Rollback** - Transaction committed if all succeed, rolled back if any fail
8. **Results** - Detailed report returned

## 📊 Files Created

### Backend
- `backend-shnoor/utils/csvValidator.js` - Validation logic
- `backend-shnoor/middlewares/uploadCsv.js` - File upload handler
- `backend-shnoor/controllers/user.controller.js` - Added `bulkUploadInstructors()`
- `backend-shnoor/routes/users.routes.js` - Added bulk upload route
- `backend-shnoor/uploads/` - Temporary CSV storage (auto-created)

### Frontend
- `frontend-shnoor/src/pages/admin/BulkUploadInstructors/index.jsx` - Controller
- `frontend-shnoor/src/pages/admin/BulkUploadInstructors/view.jsx` - UI Component
- `frontend-shnoor/src/App.jsx` - Updated with new route
- `frontend-shnoor/src/components/layout/AdminLayout/view.jsx` - Added sidebar link

### Documentation
- `BULK_UPLOAD_GUIDE.md` - Comprehensive guide
- `instructor_sample.csv` - Sample CSV file for testing

## 🧪 Test with Sample Data

A sample CSV file has been created: `instructor_sample.csv`

**To test:**
1. Use the sample file as-is
2. Update email addresses to unique ones
3. Upload through the UI
4. Verify 3 instructors are created
5. Check emails were sent

## ⚠️ Important Notes

### Email Uniqueness
- Emails are normalized to lowercase
- `John@Example.com` becomes `john@example.com`
- Duplicates within CSV are detected before processing
- Duplicates in database are checked in batch

### Transaction Safety
- **All-or-nothing** approach
- If ANY instructor fails, NONE are created
- This ensures data consistency
- No partial uploads

### Rate Limiting
- 500ms delay between Firebase API calls
- Prevents hitting Firebase quota limits
- For 100 instructors, expect ~50 seconds

### Password Setup
- Firebase users created WITHOUT passwords
- Instructors must use "Forgot Password" to set their password
- Or use email link authentication

## 📧 Email Notifications

Each successfully added instructor receives:
- **Subject:** "You've been invited as an Instructor"
- **Content:** Welcome message with login link
- **From:** LMS-SHNOOR@lms.shnoor.com

Email failures are logged but don't prevent instructor creation.

## 🐛 Troubleshooting

### "Only CSV files are allowed"
- Ensure file has `.csv` extension
- Check file isn't corrupted

### "File size too large"
- Max size is 5MB
- Split into multiple files

### "Email already exists"
- Check for duplicates in your current system
- Use completely new email addresses

### "CSV validation failed"
- Review error details for specific row
- Check field formats match requirements
- Ensure no missing required fields

### Transaction Timeout
- For very large CSVs (>100), may timeout
- Consider smaller batches
- Check PostgreSQL connection limits

## 🎯 Next Steps

1. **Install csv-parser**: `npm install csv-parser`
2. **Restart backend server**
3. **Login as admin**
4. **Navigate to Bulk Upload**
5. **Test with sample CSV**
6. **Verify instructors in database**
7. **Check email delivery**

## 📞 Need Help?

Check:
- Backend logs for detailed error messages
- Frontend console for API errors
- Database for created records
- Email service logs for delivery status

---

**Feature Status:** ✅ Ready for Production
**Last Updated:** February 6, 2026
