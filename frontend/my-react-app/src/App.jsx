import { Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import Signin from "./pages/Signin";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import ForgotPassword from "./pages/forgotpassword";
import useGetCurrentUser from "./hooks/usegetCurrentuser";

export const serverUrl = "http://localhost:5000";

function App() {
  useGetCurrentUser();
  const { userData } = useSelector((state) => state.user);

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={userData ? "/home" : "/signin"} replace />}
      />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/signin"
        element={!userData ? <Signin /> : <Navigate to="/" replace />}
      />
      <Route
        path="/forgot-password"
        element={!userData ? <ForgotPassword /> : <Navigate to="/" replace />}
      />
      <Route
        path="/"
        element={userData ? <Home /> : <Navigate to="/signin" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;