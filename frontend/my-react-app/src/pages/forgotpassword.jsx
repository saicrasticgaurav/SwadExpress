
import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App.jsx";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      if (step === 1) {
        await axios.post(`${serverUrl}/api/auth/forgot-password`, { email });
        setStep(2);
      } else if (step === 2) {
        await axios.post(`${serverUrl}/api/auth/verify-reset-otp`, { email, otp });
        setStep(3);
      } else if (step === 3) {
        if (newPassword !== confirmPassword) {
          setErrorMessage("Passwords do not match.");
          return;
        }

        await axios.post(`${serverUrl}/api/auth/reset-password`, {
          email,
          newPassword,
        });
        setStep(4);
      }
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff9f6] px-4 py-10">
      <section className="w-full max-w-md">

        <header className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-[#ff4d2d]">
            SwadExpress
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Delicious food, delivered to your door.
          </p>
        </header>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-xl sm:p-8">

          <div className="mb-5 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-3xl">
              🔐
            </div>
          </div>

          <h2 className="text-center text-2xl font-bold text-gray-900">
            {step === 1 && "Forgot Password?"}
            {step === 2 && "Verify OTP"}
            {step === 3 && "Reset Password"}
            {step === 4 && "Password Updated"}
          </h2>

          {step === 1 && (
            <p className="mb-7 mt-2 text-center text-sm text-gray-500">
              Enter your registered email address.
              We'll send you an OTP to reset your password.
            </p>
          )}

          {step === 2 && (
            <p className="mb-7 mt-2 text-center text-sm text-gray-500">
              An OTP has been sent to your email.
              Please enter the OTP below.
            </p>
          )}

          {step === 3 && (
            <p className="mb-7 mt-2 text-center text-sm text-gray-500">
              Enter your new password.
            </p>
          )}

          {step === 4 ? (
            <div className="space-y-5 text-center">
              <p className="text-sm text-gray-600">
                Your password has been reset. You can now sign in with your new password.
              </p>
              <Link
                to="/signin"
                className="block w-full rounded-xl bg-[#ff4d2d] py-3.5 font-bold text-white shadow-md transition hover:bg-[#e64323]"
              >
                Back to Sign In
              </Link>
            </div>
          ) : (
          <form className="space-y-5" onSubmit={handleForgotPassword}>

            {step === 1 && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="Enter your registered email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#ff4d2d]"
                />
              </div>
            )}

            {step === 2 && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Enter OTP
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  autoComplete="one-time-code"
                  placeholder="Enter 6-digit OTP"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-center tracking-[0.5em] outline-none focus:border-[#ff4d2d]"
                />
              </div>
            )}

            {step === 3 && (
              <>
                <div>
                  <label htmlFor="newPassword" className="mb-2 block text-sm font-semibold text-gray-700">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    placeholder="Enter new password"
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#ff4d2d]"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-gray-700">
                    Confirm New Password
                  </label>
                  <input
                    type="password" 
                    id="confirmPassword"
                    placeholder="Enter new password again"
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#ff4d2d]"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#ff4d2d] py-3.5 font-bold text-white shadow-md transition hover:bg-[#e64323] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Please wait..."
                : step === 1
                  ? "Send OTP →"
                  : step === 2
                    ? "Verify OTP →"
                    : "Reset Password →"}
            </button>

            {errorMessage && (
              <p className="text-sm text-red-600" role="alert">
                {errorMessage}
              </p>
            )}
          </form>
          )}

          {(step === 2 || step === 3) && (
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setOtp("");
                setNewPassword("");
                setConfirmPassword("");
                setErrorMessage("");
              }}
              className="mt-4 w-full text-sm font-semibold text-[#ff4d2d] hover:underline"
            >
              Change email or request a new code
            </button>
          )}

          <div className="mt-7 text-center">
            <Link
              to="/signin"
              className="text-sm font-bold text-[#ff4d2d] hover:underline"
            >
              ← Back to Sign In
            </Link>
          </div>

        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} SwadExpress
        </p>

      </section>
    </main>
  );
}

export default ForgotPassword;
