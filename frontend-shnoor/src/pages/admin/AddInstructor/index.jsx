import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../../auth/firebase";
import api from "../../../api/axios";
import AddInstructorView from "./view";

const AddInstructor = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("single"); // 'single' or 'bulk'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  // Single instructor state
  const [data, setData] = useState({
    fullName: "",
    email: "",
    subject: "",
    phone: "",
    bio: "",
  });

  // Bulk upload state
  const [file, setFile] = useState(null);
  const [bulkResults, setBulkResults] = useState(null);

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = await auth.currentUser.getIdToken();

      await api.post(
        "/api/users/instructors",
        {
          fullName: data.fullName,
          email: data.email,
          subject: data.subject,
          phone: data.phone,
          bio: data.bio,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setShowSuccessPopup(true);
    } catch (err) {
      console.error("Error adding instructor:", err);
      setError(err.response?.data?.message || "Failed to add instructor");
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.csv')) {
        setError("Please select a CSV file");
        setFile(null);
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError("");
      setBulkResults(null);
    }
  };

  const handleBulkUpload = async () => {
    if (!file) {
      setError("Please select a file first");
      return;
    }

    setLoading(true);
    setError("");
    setBulkResults(null);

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

      setBulkResults(response.data);
      setFile(null);
      
      const fileInput = document.getElementById("csv-file-input");
      if (fileInput) {
        fileInput.value = "";
      }
    } catch (err) {
      console.error("Error uploading CSV:", err);
      setError(err.response?.data?.message || "Failed to upload CSV");
      setBulkResults(err.response?.data || null);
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

  const handleBulkReset = () => {
    setFile(null);
    setBulkResults(null);
    setError("");
    const fileInput = document.getElementById("csv-file-input");
    if (fileInput) fileInput.value = "";
  };

  const handleSuccessClose = () => {
    setShowSuccessPopup(false);
    navigate("/admin/dashboard");
  };

  const handleCancel = () => {
    navigate("/admin/dashboard");
  };

  return (
    <AddInstructorView
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      data={data}
      loading={loading}
      error={error}
      handleChange={handleChange}
      handleSubmit={handleSubmit}
      handleCancel={handleCancel}
      showSuccessPopup={showSuccessPopup}
      setShowSuccessPopup={handleSuccessClose}
      // Bulk upload props
      file={file}
      bulkResults={bulkResults}
      handleFileSelect={handleFileSelect}
      handleBulkUpload={handleBulkUpload}
      handleDownloadTemplate={handleDownloadTemplate}
      handleBulkReset={handleBulkReset}
    />
  );
};

export default AddInstructor;
