{/*import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../../auth/firebase";
import api from "../../../api/axios";
import CourseListView from './view';


export const CourseList = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    const fetchCourses = async () => {
      try {
        if (!auth.currentUser) return;

        const token = await auth.currentUser.getIdToken();
        const res = await api.get("/api/courses/instructor", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setCourses(res.data);
      } catch (err) {
        console.error("Failed to load courses", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);


  const deleteCourse = async (courseId) => {
    if (!window.confirm("Delete this course?")) return;

    try {
      const token = await auth.currentUser.getIdToken();
      await api.delete(`/api/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCourses((prev) =>
        prev.filter((c) => c.courses_id !== courseId)
      );

      if (selectedCourse?.courses_id === courseId) {
        setSelectedCourse(null);
      }
    } catch (err) {
      console.error("Failed to delete course", err);
      alert("Failed to delete course");
    }
  };


  const openCourse = (course) => {
    setSelectedCourse(course);
  };

  const backToList = () => {
    setSelectedCourse(null);
  };

  const editCourse = (course) => {
    navigate(`/instructor/add-course?edit=${course.courses_id}`, {
      state: { courseData: course },
    });
  };

  return (
    <CourseListView
      loading={loading}
      courses={courses}
      navigate={navigate}
      handleDelete={deleteCourse}
      backToList={backToList}
      editCourse={editCourse}
      deleteCourse={deleteCourse}
    />
  );
};*/}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../../auth/firebase";
import api from "../../../api/axios";
import CourseListView from "./view";

export const CourseList = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  /* =========================
     FETCH COURSES
  ========================= */
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        if (!auth.currentUser) return;

        const token = await auth.currentUser.getIdToken();
        const res = await api.get("/api/courses/instructor", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setCourses(res.data);
      } catch (err) {
        console.error("Failed to load courses", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  /* =========================
     COURSE ACTIONS
  ========================= */
  const openCourse = (course) => {
    setSelectedCourse(course);
  };

  const backToList = () => {
    setSelectedCourse(null);
  };

  const editCourse = (course) => {
    navigate(`/instructor/add-course?edit=${course.courses_id}`, {
      state: { courseData: course },
    });
  };

  const deleteCourse = async (courseId) => {
    if (!window.confirm("Delete this course?")) return;

    try {
      const token = await auth.currentUser.getIdToken();
      await api.delete(`/api/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCourses((prev) =>
        prev.filter((c) => c.courses_id !== courseId)
      );

      if (selectedCourse?.courses_id === courseId) {
        setSelectedCourse(null);
      }
    } catch (err) {
      console.error("Failed to delete course", err);
      alert("Failed to delete course");
    }
  };

  const submitForReview = async (courseId) => {
    if (!window.confirm("Submit this course for admin review? You won't be able to edit it until it's reviewed.")) return;

    try {
      const token = await auth.currentUser.getIdToken();
      await api.patch(
        `/api/courses/${courseId}/submit-review`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // Update course status locally
      setCourses((prev) =>
        prev.map((c) =>
          c.courses_id === courseId
            ? { ...c, status: "review", submitted_at: new Date().toISOString() }
            : c
        )
      );

      alert("Course submitted for review successfully!");
    } catch (err) {
      console.error("Failed to submit course for review", err);
      alert(err.response?.data?.message || "Failed to submit course for review");
    }
  };

  const archiveCourse = async (courseId) => {
    if (!window.confirm("Archive this course? It will be completely hidden from all users including enrolled students. Students will not be able to access it until you unarchive it.")) return;

    try {
      const token = await auth.currentUser.getIdToken();
      await api.patch(
        `/api/courses/${courseId}/archive`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // Update course status locally
      setCourses((prev) =>
        prev.map((c) =>
          c.courses_id === courseId
            ? { ...c, status: "archived", archived_at: new Date().toISOString() }
            : c
        )
      );

      alert("Course archived successfully!");
    } catch (err) {
      console.error("Failed to archive course", err);
      alert(err.response?.data?.message || "Failed to archive course");
    }
  };

  const unarchiveCourse = async (courseId) => {
    if (!window.confirm("Unarchive this course? It will be made live in the marketplace again.")) return;

    try {
      const token = await auth.currentUser.getIdToken();
      await api.patch(
        `/api/courses/${courseId}/unarchive`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // Update course status locally
      setCourses((prev) =>
        prev.map((c) =>
          c.courses_id === courseId
            ? { ...c, status: "published", published_at: new Date().toISOString() }
            : c
        )
      );

      alert("Course unarchived successfully! It's now live.");
    } catch (err) {
      console.error("Failed to unarchive course", err);
      alert(err.response?.data?.message || "Failed to unarchive course");
    }
  };

  return (
    <CourseListView
      loading={loading}
      courses={courses}
      selectedCourse={selectedCourse}
      onOpenCourse={openCourse}
      onBack={backToList}
      onEdit={editCourse}
      onDelete={deleteCourse}
      onCreate={() => navigate("/instructor/add-course")}
      onSubmitReview={submitForReview}
      onArchive={archiveCourse}
      onUnarchive={unarchiveCourse}
    />
  );
};
export default CourseList;
