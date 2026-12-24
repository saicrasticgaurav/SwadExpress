import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { googleAuth} from "../controllers/google-auth.controller.js";
import {getCurrentUser,loginUser,logoutUser,registerUser,} from "../controllers/auth.controller.js";
import {forgotPassword,resetPassword,verifyResetOtp,} from "../controllers/password-reset.controller.js";

const router = express.Router();
router.post("/register", registerUser);
router.post("/signin", loginUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);
router.post("/google-auth", googleAuth);

router.get("/me", protect, getCurrentUser);
router.post("/logout", logoutUser);



export default router;
