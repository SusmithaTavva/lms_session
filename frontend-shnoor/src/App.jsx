import React from "react";
import { Toaster } from "react-hot-toast";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import AdminLayout from "./components/layout/AdminLayout";
import InstructorLayout from "./components/layout/InstructorLayout";
import StudentLayout from "./components/layout/StudentLayout";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ApproveUsers from "./pages/admin/ApproveUsers";

import ProfileManagement from "./pages/admin/ProfileManagement";
import ApproveCourses from "./pages/admin/ApproveCourses";
import AssignCourse from "./pages/admin/AssignCourse";
import CertificateConfig from "./pages/admin/CertificateConfig";
import AddInstructor from "./pages/admin/AddInstructor";
import AddStudent from "./pages/admin/AddStudent";

import InstructorDashboard from "./pages/instructor/InstructorDashboard";
import AddCourse from "./pages/instructor/AddCourse";
import CourseList from "./pages/instructor/CourseList";
import ExamBuilder from "./pages/instructor/ExamBuilder";
import InstructorSettings from "./pages/instructor/InstructorSettings";

import StudentDashboard from "./pages/student/StudentDashboard";
import CoursePlayer from "./pages/student/CoursePlayer";
import ExamRunner from "./pages/student/ExamRunner";
import MyCertificates from "./pages/student/MyCertificates";
import StudentCourses from "./pages/student/StudentCourses";
import StudentPerformance from "./pages/instructor/StudentPerformance";
import CourseDetail from "./pages/student/CourseDetail/index";
import ManageUsers from "./pages/admin/ManageUsers";
import Suspended from "./pages/auth/Suspended";
import PracticeSession from "./pages/student/PracticeSession";
import Landing from "./pages/Landing";
import ProfileSettings from "./pages/shared/ProfileSettings";
import StudentExams from "./pages/student/StudentExams";
import StudentChat from "./pages/student/StudentChat";
import { SocketProvider } from "./context/SocketContext";
import InstructorChat from "./pages/instructor/InstructorChat";
import Leaderboard from "./pages/student/Leaderboard";
import AddPractice from "./pages/instructor/AddPractice";
import InstructorPracticeList from "./pages/instructor/PracticeList";
import PracticeList from "./pages/student/PracticeList";
// import Leaderboard from './pages/student/Leaderboard';

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <AuthProvider>
        <SocketProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="add-instructor" element={<AddInstructor />} />
              <Route path="add-student" element={<AddStudent />} />
              <Route path="approve-users" element={<ApproveUsers />} />
              <Route path="approve-courses" element={<ApproveCourses />} />
              <Route path="assign-course" element={<AssignCourse />} />
              <Route path="certificates" element={<CertificateConfig />} />
              <Route path="manage-users" element={<ManageUsers />} />
              <Route path="settings" element={<ProfileSettings />} />
              <Route
                path="profile-management"
                element={<ProfileManagement />}
              />
            </Route>

            <Route
              path="/instructor"
              element={
                <ProtectedRoute allowedRoles={["instructor", "company"]}>
                  <InstructorLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<InstructorDashboard />} />
              <Route path="add-course" element={<AddCourse />} />
              <Route path="courses" element={<CourseList />} />
              <Route path="practice" element={<InstructorPracticeList />} />
              <Route path="practice/new" element={<AddPractice />} />
              <Route path="exams" element={<ExamBuilder />} />
              <Route path="performance" element={<StudentPerformance />} />
              <Route path="settings" element={<ProfileSettings />} />
              <Route path="chat" element={<InstructorChat />} />
            </Route>

            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={["student", "learner"]}>
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="courses" element={<StudentCourses />} />
              <Route path="course/:courseId" element={<CourseDetail />} />
              <Route path="course/:courseId/learn" element={<CoursePlayer />} />
              <Route path="practice" element={<PracticeList />} />
              <Route
                path="practice/session/:challengeId"
                element={<PracticeSession />}
              />
              <Route path="exams" element={<StudentExams />} />
              <Route path="exam/:examId" element={<ExamRunner />} />
              <Route path="settings" element={<ProfileSettings />} />
              <Route path="certificate" element={<MyCertificates />} />
              <Route path="chat" element={<StudentChat />} />

              {/* <Route path="leaderboard" element={<Leaderboard />} /> */}
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
            <Route path="/suspended" element={<Suspended />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
