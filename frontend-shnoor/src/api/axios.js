import axios from "axios";
import { auth } from "../auth/firebase";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use(
  async (config) => {
    // 🔒 FIX: Read directly from localStorage to prevent "Token Drift"
    // We must use the EXACT same string that was saved to the DB during login.
    const token = localStorage.getItem("authToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      "Your account is suspended. Please contact admin.";

    if (status === 401) {
      try {
        await auth.signOut();
      } catch (e) {
        console.error("Logout error:", e);
      }

      if (window.location.pathname !== "/login") {
        alert(message);
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default api;
