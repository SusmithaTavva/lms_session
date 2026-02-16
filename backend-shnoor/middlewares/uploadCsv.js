import multer from "multer";
import path from "path";

// Configure multer for CSV file uploads with memory storage
// Using memory storage so req.file.buffer is available for csv-parser
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Accept only CSV files
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (ext === ".csv") {
    cb(null, true);
  } else {
    cb(new Error("Only CSV files are allowed"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
});

export default upload;
