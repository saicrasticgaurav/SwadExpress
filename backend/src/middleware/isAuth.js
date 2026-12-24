import jwt from "jsonwebtoken";
import config from "../config/config.js";

export const isAuth = (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({
      message: "Authentication token is required",
    });
  }

  try {
    const decodedToken = jwt.verify(token, config.JWT_SECRET);
    req.userId = decodedToken.userId;
    return next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};