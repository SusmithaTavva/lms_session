import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../../auth/firebase";
import api from "../../../api/axios";
import BulkUploadView from "./view";

const BulkUploadInstructors = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file type
      if (!selectedFile.name.endsWith('.csv')) {
        setError("Please select a CSV file");
        setFile(null);
        return;
      }
      // Validate file size (max 5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError("");
      setResults(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file first");
      return;
    }

    setLoading(true);
    setError("");
    setResults(null);

    try {
      const token = await auth.currentUser.getIdToken();
      const formData = new FormData();
      formData.append("csv", file);

      const response = await api.post("/api/users/instructors/bulk", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setResults(response.data);
      setFile(null);
      
      // Reset file input
      const fileInput = document.getElementById("csv-file-input");
      if (fileInput) {
        fileInput.value = "";
      }
    } catch (err) {
      console.error("Error uploading CSV:", err);
      setError(err.response?.data?.message || "Failed to upload CSV");
      setResults(err.response?.data || null);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = () => {
    const csvContent = `fullName,email,subject,phone,bio
"John Doe","john.doe@example.com","Mathematics & Statistics","+1-555-0100","PhD in Applied Mathematics with 15 years of teaching experience"
"Jane Smith","jane.smith@company.com","Web Development","","Full-stack developer specializing in React and Node.js"
"Dr. Ahmad Khan","ahmad@university.edu","Data Science","+44-20-1234-5678","Expert in machine learning and statistical analysis"`;

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "instructor_template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setFile(null);
    setResults(null);
    setError("");
    document.getElementById("csv-file-input").value = "";
  };

  const handleCancel = () => {
    navigate("/admin/dashboard");
  };

  return (
    <BulkUploadView
      file={file}
      loading={loading}
      results={results}
      error={error}
      handleFileSelect={handleFileSelect}
      handleUpload={handleUpload}
      handleDownloadTemplate={handleDownloadTemplate}
      handleReset={handleReset}
      handleCancel={handleCancel}
    />
  );
};

export default BulkUploadInstructors;
