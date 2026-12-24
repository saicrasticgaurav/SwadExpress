import { useState } from "react";
import { Link } from "react-router-dom";
import { serverUrl } from "../App.jsx";
import axios from "axios";
import GoogleSignInButton from "./GoogleSignInButton.jsx";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice.js";




function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("user");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dispatch=useDispatch()

  const handleSignUp = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/register`,
        {
          fullName,
          email,
          password,
          mobile,
          role,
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

      <section className="w-full max-w-lg mx-auto">

        {/* Header */}
        <header className="mb-4 text-center">
          <h1 className="text-3xl font-extrabold text-[#ff4d2d]">
            SwadExpress
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Create an account and discover delicious food.
          </p>
        </header>

        {/* Signup Card */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xl sm:p-7">

          <h2 className="text-2xl font-bold text-gray-900">
            Create your account
          </h2>

          <p className="mb-5 mt-2 text-sm text-gray-500">
            Join SwadExpress to order your favourite meals.
          </p>

          {/* Signup Form */}
          <form className="space-y-3" onSubmit={handleSignUp}>

            {/* Full Name */}
            <div>
              <label
                htmlFor="signup-name"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Full Name
              </label>

              <input
                id="signup-name"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none transition focus:border-[#ff4d2d] focus:ring-2 focus:ring-orange-100"
                onChange={(e) => setFullName(e.target.value)}
                value={fullName}
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="signup-email"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Email Address
              </label>

              <input
                id="signup-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none transition focus:border-[#ff4d2d] focus:ring-2 focus:ring-orange-100"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
              />
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="signup-mobile"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Mobile Number{" "}
                <span className="font-normal text-gray-400">(required)</span>
              </label>

              <input
                id="signup-mobile"
                name="mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="Enter your phone number"
                autoComplete="tel"
                pattern="[6-9][0-9]{9}"
                required
                title="Enter a valid 10-digit Indian mobile number"
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none transition focus:border-[#ff4d2d] focus:ring-2 focus:ring-orange-100"
                onChange={(e) => setMobile(e.target.value)}
                value={mobile}
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="signup-password"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Password
              </label>

              <div className="flex items-center rounded-xl border border-gray-300 focus-within:border-[#ff4d2d] focus-within:ring-2 focus-within:ring-orange-100">

                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className="min-w-0 flex-1 rounded-xl px-4 py-2.5 outline-none"
                  onChange={(e) => setPassword(e.target.value)}
                  value={password}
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

            {/* Role Selection */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Select Your Role
              </label>

              <div className="grid grid-cols-3 gap-2">
                {["user", "owner", "deliveryBoy"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRole(item)}
                    className={`rounded-xl border py-2.5 text-sm font-semibold capitalize transition ${
                      role === item
                        ? "border-[#ff4d2d] bg-[#ff4d2d] text-white"
                        : "border-gray-300 text-gray-700 hover:border-[#ff4d2d]"
                    }`}
                  >
                    {item === "deliveryBoy" ? "Delivery Boy" : item}
                  </button>
                ))}
              </div>
            </div>

            {/* Signup Button */}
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
              {isSubmitting ? "Creating your account..." : "Sign Up →"}
            </button>

            {/* Google Button */}
            <GoogleSignInButton
              serverUrl={serverUrl}
              label="Sign up with Google"
              disabled={isSubmitting}
              isSignup={true}
              mobile={mobile}
            />

          </form>

          {/* Signin Link */}
          <p className="mt-5 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link
              to="/signin"
              className="font-bold text-[#ff4d2d] hover:underline"
            >
              Sign In
            </Link>
          </p>

        </div>
      </section>
    </main>
  );
}

export default Signup;
