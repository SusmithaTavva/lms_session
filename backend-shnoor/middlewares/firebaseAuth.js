import admin from "../services/firebaseAdmin.js";
import pool from "../db/postgres.js";

const firebaseAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ message: "Authorization token missing or invalid" });
    }
    const token = authHeader.split(" ")[1];
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.firebase = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || decodedToken.email,
    };

    // 🚀 Single Device Login Enforce
    // Skip for login/register routes
    const isLoginRoute = req.originalUrl.includes("/api/auth/login");
    const isRegisterRoute = req.originalUrl.includes("/api/auth/register");

    if (!isLoginRoute && !isRegisterRoute) {
      const result = await pool.query(
        "SELECT active_token FROM users WHERE firebase_uid = $1",
        [decodedToken.uid]
      );

      const dbTokenRaw = result.rows[0]?.active_token;

      // Clean tokens for comparison
      // verifyIdToken(token) uses the raw token without Bearer, so 'token' variable here is already split from header
      // But let's be extra safe and ensure we are comparing apples to apples
      const incomingToken = token.trim();
      const storedToken = dbTokenRaw ? dbTokenRaw.trim() : null;

      const isMatch = incomingToken === storedToken;

      // Detailed Logging
      console.log('--- Single Device Check ---');
      console.log('Incoming Header Token:', incomingToken.slice(-20) + '...');
      console.log('Stored DB Token:      ', storedToken ? storedToken.slice(-20) + '...' : 'NULL');
      console.log('Match Status:         ', isMatch ? '✅ MATCH' : '❌ MISMATCH');
      console.log('---------------------------');

      // Fail-Safe: If storedToken is null, we might decide to allow it (legacy session or first login glitch)
      // Strict Mode: Block if storedToken is present AND mismatches.
      if (storedToken && !isMatch) {
        console.warn(`[AuthMiddleware] 🚫 Blocked: Token mismatch for user ${decodedToken.email}`);
        return res.status(401).json({
          message: "Session expired. You are logged in on another device.",
          reason: "Token Mismatch"
        });
      }

      // Optional: If storedToken is null, we could update it here to "heal" the session, 
      // but for now we just allow it as requested.
      if (!storedToken) {
        console.warn(`[AuthMiddleware] ⚠️ Allowing request despite NULL active_token for ${decodedToken.email}`);
      }
    }

    next();
  } catch (error) {
    console.error("❌ Firebase auth error:", error.message);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export default firebaseAuth;
