import { useEffect, useState } from "react";
import api from "../../../api/axios";
import ApproveCoursesView from "./view";

const ApproveCourses = () => {
  const [pendingCourses, setPendingCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingCourses();
  }, []);

  const fetchPendingCourses = async () => {
    try {
      const res = await api.get("/api/admin/courses/pending");
      setPendingCourses(res.data.courses);
    } catch (err) {
      console.error("Failed to load pending courses", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchModules = async (courses_id) => {
    try {
      const res = await api.get(`/api/courses/${courses_id}/modules`);
      setModules(res.data);
    } catch (err) {
      console.error("Failed to load modules", err);
      setModules([]);
    }
  };

  const selectCourse = async (course) => {
    setSelectedCourse(course);
    await fetchModules(course.courses_id);
  };

  const closeDetails = () => {
    setSelectedCourse(null);
    setModules([]);
  };

  const updateStatus = async (courseId, action) => {
    const actionText = action === 'publish' ? 'publish this course' : 'reject this course';
    if (!window.confirm(`Are you sure you want to ${actionText}?`)) return;

    try {
      if (action === 'publish') {
        await api.patch(`/api/courses/${courseId}/publish`);
      } else if (action === 'reject') {
        await api.patch(`/api/courses/${courseId}/reject`);
      }

      setPendingCourses((prev) =>
        prev.filter((c) => c.courses_id !== courseId)
      );

      closeDetails();
      alert(`Course ${action === 'publish' ? 'published' : 'rejected'} successfully!`);
    } catch (err) {
      console.error("Status update failed", err);
      alert(err.response?.data?.message || "Failed to update course status");
    }
  };

  return (
    <ApproveCoursesView
      loading={loading}
      pendingCourses={pendingCourses}
      selectedCourse={selectedCourse}
      setSelectedCourse={selectCourse}   
      modules={modules}
      handleAction={updateStatus}       
    />
  );
};


export default ApproveCourses;
