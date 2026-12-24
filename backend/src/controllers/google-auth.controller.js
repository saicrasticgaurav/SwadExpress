import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import config from "../config/config.js";

const normalizeMobile = (mobile) =>
  typeof mobile === "string" ? mobile.trim() : "";

const isValidMobile = (mobile) => /^[6-9]\d{9}$/.test(mobile);

const createAuthenticatedResponse = (res, user, message = "Google sign-in successful") => {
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
      message,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
      },
    });
};

const ensureAccountMobile = async (user, mobile) => {
  const registeredMobile = normalizeMobile(user.mobile || user.phone);

  if (!registeredMobile) {
    user.mobile = mobile;
    await user.save();
    return true;
  }

  if (registeredMobile !== mobile) {
    return false;
  }

  if (!user.mobile) {
    user.mobile = registeredMobile;
    await user.save();
  }

  return true;
};

export const googleAuth = async (req, res) => {
  const {
    idToken,
    fullName: suppliedFullName,
    email: suppliedEmail,
    mobile,
    isSignup,
  } = req.body || {};

  if (typeof idToken !== "string" || !idToken.trim()) {
    return res.status(400).json({
      success: false,
      message: "A Google sign-in token is required",
    });
  }

  if (typeof isSignup !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "isSignup must be a boolean",
    });
  }

  const normalizedMobile = isSignup ? normalizeMobile(mobile) : "";
  if (isSignup && !isValidMobile(normalizedMobile)) {
    return res.status(400).json({
      success: false,
      message: "A valid 10-digit Indian mobile number is required for signup",
    });
  }

  const apiKey = config.FIREBASE_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      success: false,
      message: "Google sign-in is not configured on the server",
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
    if (
      typeof suppliedEmail === "string" &&
      suppliedEmail.trim().toLowerCase() !== email
    ) {
      return res.status(401).json({
        success: false,
        message: "Google email does not match the verified account",
      });
    }

    const requestedName =
      typeof suppliedFullName === "string" ? suppliedFullName.trim() : "";
    const fullName = (firebaseUser.displayName || requestedName || email.split("@")[0])
      .trim()
      .slice(0, 80);

    let user = await User.findOne({ email });
    if (!isSignup) {
      if (!user) {
        return res.status(404).json({
          message: "No account found with this Google email. Please sign up first.",
        });
      }

      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: "Your account is inactive",
        });
      }

      return createAuthenticatedResponse(res, user);
    }

    if (!user) {
      user = await User.create({
        fullName: fullName.length >= 2 ? fullName : "Google User",
        email,
        mobile: normalizedMobile,
      });
    } else if (!(await ensureAccountMobile(user, normalizedMobile))) {
      return res.status(400).json({
        success: false,
        message:
          "Entered mobile number does not match the number registered with this account.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    return createAuthenticatedResponse(res, user, "Google signup successful");
  } catch (error) {
    if (error.code === 11000 && email && isSignup) {
      try {
        const user = await User.findOne({ email });
        if (!user) {
          console.error("Google sign-in account creation race did not find the account");
          return res.status(500).json({
            success: false,
            message: "Unable to complete Google sign-in",
          });
        }
        if (!(await ensureAccountMobile(user, normalizedMobile))) {
          return res.status(400).json({
            success: false,
            message:
              "Entered mobile number does not match the number registered with this account.",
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
