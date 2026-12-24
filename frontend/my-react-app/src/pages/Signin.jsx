import { useState } from "react";
import { Link } from "react-router-dom";
import { serverUrl } from "../App.jsx";
import axios from "axios";
import GoogleSignInButton from "./GoogleSignInButton.jsx";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { setUserData } from "../redux/userSlice.js";
import { useDispatch } from "react-redux";

function Signin() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dispatch=useDispatch()

  const handleSignIn = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/signin`,
        {
          email,
          password,
        },
        {
          withCredentials: true,
        }
      );
     dispatch(setUserData(result.data))

      console.log(result.data);
    } catch (error) {
      console.log(error.response?.data || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-dvh w-full flex flex-col items-center justify-center bg-[#fff9f6] px-4 py-4">

      <section className="w-full max-w-md mx-auto">

        {/* Header */}
        <header className="mb-4 text-center">
          <h1 className="text-3xl font-extrabold text-[#ff4d2d]">
            SwadExpress
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Delicious food, delivered to your door.
          </p>
        </header>

        {/* Signin Card */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xl sm:p-7">

          <h2 className="text-2xl font-bold text-gray-900">
            Welcome back!
          </h2>

          <p className="mb-5 mt-2 text-sm text-gray-500">
            Sign in to discover your favourite meals.
          </p>

          {/* Signin Form */}
          <form className="space-y-4" onSubmit={handleSignIn}>

            {/* Email */}
            <div>
              <label
                htmlFor="signin-email"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Email Address
              </label>

              <input
                id="signin-email"
                name="email"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none transition focus:border-[#ff4d2d] focus:ring-2 focus:ring-orange-100"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="signin-password"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Password
              </label>

              <div className="flex items-center rounded-xl border border-gray-300 focus-within:border-[#ff4d2d] focus-within:ring-2 focus-within:ring-orange-100">

                <input
                  id="signin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="min-w-0 flex-1 rounded-xl px-4 py-2.5 outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                 type="button"
                 onClick={() => setShowPassword((visible) => !visible)}
                 className="px-4 text-[#ff4d2d] cursor-pointer flex items-center"
              aria-label={showPassword ? "Hide password" : "Show password"}
       >
    {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
  </button>
              </div>
            </div>

            {/* Forgot Password */}
           <div className="flex justify-end">
           <Link
              to="/forgot-password"
              className="text-sm font-semibold text-[#ff4d2d] hover:underline">
            Forgot password?
           </Link>
        </div>


            {/* Signin Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff4d2d] py-3 font-bold text-white shadow-md transition hover:bg-[#e64323] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && (
                <span
                  aria-hidden="true"
                  className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent"
                />
              )}
              {isSubmitting ? "Verifying sign-in..." : "Sign In →"}
            </button>

            {/* Google Button */}
            <GoogleSignInButton
              serverUrl={serverUrl}
              disabled={isSubmitting}
              isSignup={false}
            />

          </form>

          {/* Create Account */}
          <p className="mt-5 text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-bold text-[#ff4d2d] hover:underline"
            >
              Create Account
            </Link>
          </p>

        </div>

        {/* Footer */}
        <p className="mt-4 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} SwadExpress
        </p>

      </section>
    </main>
  );
}

export default Signin;
