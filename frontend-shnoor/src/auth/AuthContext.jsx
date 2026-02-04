import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import api from "../api/axios"; // Keeps your existing axios path

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);

  // We consolidate everything into 'userData' to match the database row
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // Only set syncing if we are not in initial load (loading handles that)
      if (!loading) setIsSyncing(true);

      if (user) {
        try {
          // 1. Get Fresh Token
          const token = await user.getIdToken(true);

          // 2. 🔒 Lock it in LocalStorage (Critical for Single Device Logic)
          localStorage.setItem("authToken", token);

          // 3. Sync with Backend
          const res = await api.post(
            "/api/auth/login",
            {},
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          // 4. Status Check
          const dbStatus = res.data.user.status.toLowerCase();

          if (dbStatus === 'blocked' || dbStatus === 'pending') {
            throw new Error("Account is not active");
          }

          // 5. Save User Data
          setCurrentUser(user);
          setUserData({
            user_id: res.data.user.user_id,
            role: res.data.user.role.toLowerCase(),
            status: dbStatus,
            full_name: user.displayName,
            email: user.email
          });

        } catch (error) {
          console.error("AuthContext backend sync failed:", error);

          // Auto-register new Google users
          if (error.response?.status === 404) {
            try {
              const token = await user.getIdToken(true);
              localStorage.setItem("authToken", token); // Update storage again just in case

              // Register
              await api.post("/api/auth/register", {
                token,
                fullName: user.displayName || user.email.split('@')[0],
                role: "student"
              });

              // Retry login
              const loginRes = await api.post(
                "/api/auth/login",
                {},
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

              const dbStatus = loginRes.data.user.status.toLowerCase();

              if (dbStatus === 'blocked' || dbStatus === 'pending') {
                throw new Error("Account is not active");
              }

              setCurrentUser(user);
              setUserData({
                user_id: loginRes.data.user.user_id,
                role: loginRes.data.user.role.toLowerCase(),
                status: dbStatus,
                full_name: user.displayName,
                email: user.email
              });

              setLoading(false);
              setIsSyncing(false);
              return;
            } catch (registerError) {
              console.error("Auto-registration failed:", registerError);

              // Clean up
              localStorage.removeItem("authToken");
              setCurrentUser(null);
              setUserData(null);
              setLoading(false);
              setIsSyncing(false);
              await signOut(auth);

              if (registerError.message === "Account is not active") {
                alert("Account created successfully! Your account is pending admin approval.");
              } else {
                alert("Failed to create your account. Please try again or contact support.");
              }
              return;
            }
          }

          // Handle blocked/errors
          localStorage.removeItem("authToken"); // Clean up
          setCurrentUser(null);
          setUserData(null);
          setLoading(false);
          setIsSyncing(false);
          await signOut(auth);

          if (error.response?.status === 403 || error.message === "Account is not active") {
            alert("Access Denied: Your account is pending approval or blocked.");
          }
          return;
        }
      } else {
        // User logged out
        localStorage.removeItem("authToken");
        setCurrentUser(null);
        setUserData(null);
      }
      setLoading(false);
      setIsSyncing(false);
    });

    return () => unsubscribe();
  }, [loading]);

  const logout = async () => {
    localStorage.removeItem("authToken");
    await signOut(auth);
    setCurrentUser(null);
    setUserData(null);
  };

  const value = {
    currentUser,
    userData,
    userRole: userData?.role || null,
    userStatus: userData?.status || null,
    loading,
    isSyncing,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}