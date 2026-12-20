import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import User from "../models/user.model.js";
import { sendResetOtp } from "../util/mail.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const invalidOtpMessage = "The OTP is invalid or has expired. Request a new one.";

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};
    if (typeof email !== "string" || !emailPattern.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
//     Why return success even when the user doesn't exist?
// Security reason: It prevents attackers from discovering which email addresses are registered on your website.
// This is called preventing user enumeration.
    // This is called preventing user enumeration.
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account exists for this email, an OTP has been sent.",
      });
    }

    const otp = randomInt(0, 1_000_000).toString().padStart(6, "0");
    user.resetOtp = await bcrypt.hash(otp, 10);
    user.otpExpire = new Date(Date.now() + 10 * 60 * 1000);
    user.isOtpVerified = false;
    user.resetOtpAttempts = 0;
    await user.save();

    try {
      await sendResetOtp(user.email, otp);
    } catch (error) {
      user.resetOtp = undefined;
      user.otpExpire = undefined;
      user.isOtpVerified = false;
      user.resetOtpAttempts = 0;
      await user.save();
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: "If an account exists for this email, an OTP has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    return res.status(503).json({
      success: false,
      message: "Unable to send a password reset email right now. Please try again later.",
    });
  }
};

export const verifyResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body || {};
    if (
      typeof email !== "string" ||
      typeof otp !== "string" ||
      !emailPattern.test(email.trim()) ||
      !/^\d{6}$/.test(otp)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address and 6-digit OTP",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+resetOtp +otpExpire +isOtpVerified +resetOtpAttempts");

    if (
      !user ||
      !user.resetOtp ||
      !user.otpExpire ||
      user.otpExpire <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: invalidOtpMessage,
      });
    }

    if (!(await bcrypt.compare(otp, user.resetOtp))) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
      if (user.resetOtpAttempts >= 5) {
        user.resetOtp = undefined;
        user.otpExpire = undefined;
        user.isOtpVerified = false;
        user.resetOtpAttempts = 0;
      }
      await user.save();
      return res.status(400).json({
        success: false,
        message: invalidOtpMessage,
      });
    }

    user.isOtpVerified = true;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "OTP verified. You can now choose a new password.",
    });
  } catch (error) {
    console.error("OTP verification error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to verify the OTP right now",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body || {};
    if (
      typeof email !== "string" ||
      !emailPattern.test(email.trim()) ||
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address and a password between 8 and 72 characters",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+resetOtp +otpExpire +isOtpVerified");

    if (
      !user ||
      !user.isOtpVerified ||
      !user.resetOtp ||
      !user.otpExpire ||
      user.otpExpire <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Verify a valid OTP before resetting your password",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.resetOtp = undefined;
    user.otpExpire = undefined;
    user.isOtpVerified = false;
    user.resetOtpAttempts = 0;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please sign in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to reset your password right now",
    });
  }
};
