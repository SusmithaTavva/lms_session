import React, { useState, useEffect } from 'react';
import DateRangeFilter from '../../../components/DateRangeFilter';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../../auth/firebase';
import api from '../../../api/axios';
import InstructorDashboardView from './view';

export const InstructorDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
      myCourses: 0,
      totalStudents: 0,
      avgRating: 0,
      coursesChange: 0,
      studentsChange: 0
    });
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState('Instructor');
    const [dateRange, setDateRange] = useState(null);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        const token = await auth.currentUser.getIdToken(true);
        const [courseRes, studentRes] = await Promise.all([
          api.get("/api/courses/instructor/stats", {
            headers: { Authorization: `Bearer ${token}` },
            params: dateRange || {},
          }),
          api.get("/api/assignments/instructor/students/count", {
            headers: { Authorization: `Bearer ${token}` },
            params: dateRange || {},
          }),
        ]);
        setStats({
          myCourses: Number(courseRes.data.total_courses),
          totalStudents: Number(studentRes.data.total_students),
          avgRating: 4.8, // keep static
          coursesChange: courseRes.data.coursesChange || 0,
          studentsChange: studentRes.data.studentsChange || 0
        });
      } catch (err) {
        console.error("Dashboard stats error:", err);
      } finally {
        setLoading(false);
      }
    };
    if (auth.currentUser) fetchDashboardStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange]);


    return (
      <InstructorDashboardView
        loading={loading}
        userName={userName}
        stats={stats}
        navigate={navigate}
        dateRange={dateRange}
        setDateRange={setDateRange}
      />
    );
};

export default InstructorDashboard;
