import { useState } from "react";
import axios from "axios";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { FcGoogle } from "react-icons/fc";
import { auth } from "../../firebase.js";

import { data } from "react-router-dom";
import { setUserData } from "../redux/userSlice.js";
import { useDispatch } from "react-redux";

function GoogleSignInButton({
  serverUrl,
  label = "Continue with Google",
  disabled = false,
  isSignup = false,
  mobile = "",
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const dispatch=useDispatch()

  const handleGoogleSignIn = async () => {
    const normalizedMobile =
      typeof mobile === "string" ? mobile.trim() : "";
    if (isSignup && !/^[6-9]\d{9}$/.test(normalizedMobile)) {
      setIsError(true);
      setMessage("Enter a valid 10-digit mobile number to continue with Google.");
      return;
    }

    setIsLoading(true);
    setIsVerifying(false);
    setMessage("");
    setIsError(false);

    try {
      const credential = await signInWithPopup(auth, new GoogleAuthProvider());
      const idToken = await credential.user.getIdToken();
      setIsVerifying(true);
      const response = await axios.post(
        `${serverUrl}/api/auth/google-auth`,
        {
          idToken,
          fullName: credential.user.displayName || "",
          email: credential.user.email || "",
          isSignup,
          ...(isSignup ? { mobile: normalizedMobile } : {}),
        },
        { withCredentials: true }
      );
      dispatch(setUserData(response.data))

      setMessage(`Signed in as ${response.data.user.fullName}.`);
    } catch (error) {
      setIsError(true);
      setMessage(
        error.response?.data?.message ||
          (error.code === "auth/popup-closed-by-user"
            ? "Google sign-in was cancelled."
            : error.code === "auth/popup-blocked"
              ? "Allow pop-ups for this site and try again."
              : "Google sign-in failed. Please try again.")
      );
    } finally {
      setIsLoading(false);
      setIsVerifying(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isLoading || disabled}
        aria-busy={isLoading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <span
            aria-hidden="true"
            className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : (
          <FcGoogle size={20} />
        )}
        <span>
          {isLoading
            ? isVerifying
              ? "Verifying with SwadExpress..."
              : "Connecting to Google..."
            : label}
        </span>
      </button>

      {message && (
        <p
          className={`mt-2 text-center text-sm ${
            isError ? "text-red-600" : "text-green-700"
          }`}
          role={isError ? "alert" : "status"}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default GoogleSignInButton;
