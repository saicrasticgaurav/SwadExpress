import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import config from "../config/config.js";

const createAuthenticatedResponse = (res, user) => {
  const token = jwt.sign(
    { userId: user._id.toString(), role: user.role },
    config.JWT_SECRET,
    { expiresIn: "1d" }
  );

  return res
    .cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    })
    .status(200)
    .json({
      success: true,
      message: "Google sign-in successful",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
};

export const googleAuth = async (req, res) => {
  const apiKey = config.FIREBASE_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      success: false,
      message: "Google sign-in is not configured on the server",
    });
  }

  const { idToken } = req.body || {};
  if (typeof idToken !== "string" || !idToken.trim()) {
    return res.status(400).json({
      success: false,
      message: "A Google sign-in token is required",
    });
  }

  let email;
  try {
    const verificationResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!verificationResponse.ok) {
      return res.status(verificationResponse.status >= 500 ? 503 : 401).json({
        success: false,
        message:
          verificationResponse.status >= 500
            ? "Google sign-in is temporarily unavailable"
            : "Google sign-in could not be verified",
      });
    }

    const verification = await verificationResponse.json();
    const firebaseUser = verification.users?.[0];
    const providerIsGoogle = firebaseUser?.providerUserInfo?.some(
      (provider) => provider.providerId === "google.com"
    );

    if (
      !firebaseUser ||
      !providerIsGoogle ||
      firebaseUser.emailVerified !== true ||
      typeof firebaseUser.email !== "string"
    ) {
      return res.status(401).json({
        success: false,
        message: "Use a verified Google account to sign in",
      });
    }

    email = firebaseUser.email.trim().toLowerCase();
    const fullName = (firebaseUser.displayName || email.split("@")[0])
      .trim()
      .slice(0, 80);

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        fullName: fullName.length >= 2 ? fullName : "Google User",
        email,
        password: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    return createAuthenticatedResponse(res, user);
  } catch (error) {
    if (error.code === 11000 && email) {
      try {
        const user = await User.findOne({ email });
        if (!user) {
          console.error("Google sign-in account creation race did not find the account");
          return res.status(500).json({
            success: false,
            message: "Unable to complete Google sign-in",
          });
        }
        if (!user.isActive) {
          return res.status(403).json({
            success: false,
            message: "Your account is inactive",
          });
        }
        return createAuthenticatedResponse(res, user);
      } catch (retryError) {
        console.error("Google sign-in error:", retryError.message);
        return res.status(500).json({
          success: false,
          message: "Unable to complete Google sign-in",
        });
      }
    }

    console.error("Google sign-in error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to complete Google sign-in",
    });
  }
};
