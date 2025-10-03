// import jwt from "jsonwebtoken";
// import User from "../models/user.js";

// export const authenticate = async (req, res, next) => {
//   const token = req.headers.authorization?.split(" ")[1];
//   if (!token) {
//     return res.status(401).json({ error: "Access Denied.No token found" });
//   }

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     const user = await User.findById(decoded.id).select("-password");
//     console.log(decoded);

//     req.user = user; // Attach user info to request object
//     next(); // Proceed to the next middleware or route handler
//   } catch (error) {
//     res.status(401).json({ error: "Invalid token" });
//   }
// };

// middleware/auth.js
import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const authenticate = async (req, res, next) => {
  try {
    console.log("🔐 Auth Middleware - Headers:", req.headers);

    const authHeader = req.headers.authorization;
    console.log("🔐 Auth Header:", authHeader);

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ message: "Authorization header with Bearer token required" });
    }

    const token = authHeader.split(" ")[1];
    console.log("🔐 Token:", token);

    if (!token) {
      return res.status(401).json({ message: "Access token required" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("🔐 Decoded Token:", decoded);

    const user = await User.findById(decoded._id).select("-password");
    console.log("🔐 Found User:", user);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    console.log("🔐 req.user set:", req.user);
    next();
  } catch (error) {
    console.error("🔐 Auth error:", error);
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token" });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired" });
    }
    return res.status(401).json({ message: "Authentication failed" });
  }
};
