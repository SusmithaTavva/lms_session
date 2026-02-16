// Analytics API handler for admin and instructor dashboards
import api from "./axios";

export const fetchAdminAnalytics = async (params = {}) => {
  const res = await api.get("/api/admin/dashboard-stats", { params });
  return res.data;
};

export const fetchInstructorAnalytics = async (params = {}) => {
  const res = await api.get("/api/instructor/dashboard-stats", { params });
  return res.data;
};
