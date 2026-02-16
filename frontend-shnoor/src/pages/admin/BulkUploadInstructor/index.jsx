import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../../auth/firebase";
import api from "../../../api/axios";
import BulkUploadInstructorView from "./view";

const BulkUploadInstructor = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        setError("Please select a valid CSV file");
        setFile(null);
        return;
      }

      if (selectedFile.size > 5 * 1024 * 1024) { // 5MB
        setError("File size must be less than 5MB");
        setFile(null);
        return;
      }

      setFile(selectedFile);
      setError("");
      setUploadResult(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError("Please select a CSV file");
      return;
    }

    setLoading(true);
    setError("");
    setUploadResult(null);

    try {
      const token = await auth.currentUser.getIdToken();
      
      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post(
        "/api/users/instructors/bulk",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setUploadResult(response.data);
      setFile(null);
      
      // Reset file input
      const fileInput = document.getElementById('csv-file-input');
      if (fileInput) fileInput.value = '';

    } catch (err) {
      console.error("Error uploading CSV:", err);
      
      if (err.response?.data) {
        setError(err.response.data.message || "Failed to upload CSV");
        setUploadResult(err.response.data);
      } else {
        setError("Failed to upload CSV. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/admin/dashboard");
  };

  const downloadTemplate = () => {
    const csvContent = `fullName,email,subject,phone,bio
"John Doe","john.doe@example.com","Mathematics & Statistics","+1-555-0100","PhD in Applied Mathematics"
"Jane Smith","jane.smith@example.com","Web Development","","Full-stack developer with 10 years experience"
"Dr. Ahmad Khan","ahmad@university.edu","Data Science","+44-20-1234-5678","Specializes in machine learning and AI"`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'instructors_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <BulkUploadInstructorView
      file={file}
      loading={loading}
      error={error}
      uploadResult={uploadResult}
      handleFileChange={handleFileChange}
      handleSubmit={handleSubmit}
      handleCancel={handleCancel}
      downloadTemplate={downloadTemplate}
    />
  );
};

export default BulkUploadInstructor;
