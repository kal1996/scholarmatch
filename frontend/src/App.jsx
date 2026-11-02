import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Scholarships from "./pages/Scholarships";
import ScholarshipDetails from "./pages/ScholarshipDetails";
import ScholarshipProviderPage from "./pages/ScholarshipProviderPage";
import Login from "./pages/Login";
import Register from "./pages/Register";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";

import ProviderDashboard from "./pages/provider/ProviderDashboard";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />

        <Routes>
          {/* Public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/scholarships" element={<Scholarships />} />
          <Route path="/scholarships/:id" element={<ScholarshipDetails />} />
          <Route path="/scholarship-providers" element={<ScholarshipProviderPage />} />
          <Route path="/providers" element={<Navigate to="/scholarship-providers" replace />} />
          <Route path="/for-providers" element={<Navigate to="/scholarship-providers" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student pages (STUDENT role only) */}
          <Route element={<ProtectedRoute roles={["STUDENT"]} />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/profile" element={<StudentProfile />} />
          </Route>

          {/* Provider / Organizer pages (ORGANIZER role only) */}
          <Route element={<ProtectedRoute roles={["ORGANIZER"]} />}>
            <Route path="/provider/dashboard" element={<ProviderDashboard />} />
            <Route path="/provider/profile" element={<ProviderDashboard />} />
            <Route path="/provider/scholarships" element={<ProviderDashboard />} />
            <Route path="/provider/applications" element={<ProviderDashboard />} />
          </Route>

          {/* Anything unknown goes home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
