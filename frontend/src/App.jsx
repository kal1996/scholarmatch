import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Scholarships from "./pages/Scholarships";
import ScholarshipDetails from "./pages/ScholarshipDetails";
import AboutUs from "./pages/AboutUs";
import HowItWorks from "./pages/HowItWorks";
import ContactUs from "./pages/ContactUs";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Login from "./pages/Login";
import Register from "./pages/Register";

import StudentDashboard from "./pages/student/StudentDashboard";
import ProviderDashboard from "./pages/provider/ProviderDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";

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
          <Route path="/about" element={<AboutUs />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student pages (STUDENT role only) with dedicated sidebar views */}
          <Route element={<ProtectedRoute roles={["STUDENT"]} />}>
            <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/profile" element={<StudentDashboard />} />
            <Route path="/student/academic" element={<StudentDashboard />} />
            <Route path="/student/scholarships" element={<StudentDashboard />} />
            <Route path="/student/find-scholarships" element={<Navigate to="/student/scholarships" replace />} />
            <Route path="/student/recommendations" element={<Navigate to="/student/matches" replace />} />
            <Route path="/student/recommendation-requests" element={<Navigate to="/student/matches" replace />} />
            <Route path="/student/matches" element={<StudentDashboard />} />
            <Route path="/student/saved" element={<StudentDashboard />} />
            <Route path="/student/applications" element={<StudentDashboard />} />
            <Route path="/student/history" element={<StudentDashboard />} />
            <Route path="/student/notifications" element={<StudentDashboard />} />
            <Route path="/student/documents" element={<StudentDashboard />} />
            <Route path="/student/recommendation-letters" element={<Navigate to="/student/documents" replace />} />
            <Route path="/student/settings" element={<StudentDashboard />} />
          </Route>

          {/* Provider / Organizer pages (ORGANIZER role only) */}
          <Route element={<ProtectedRoute roles={["ORGANIZER"]} />}>
            <Route path="/provider" element={<Navigate to="/provider/dashboard" replace />} />
            <Route path="/provider/dashboard" element={<ProviderDashboard />} />
            <Route path="/provider/scholarships" element={<ProviderDashboard />} />
            <Route path="/provider/applications" element={<ProviderDashboard />} />
            <Route path="/provider/analytics" element={<ProviderDashboard />} />
            <Route path="/provider/reports" element={<ProviderDashboard />} />
            <Route path="/provider/profile" element={<ProviderDashboard />} />
            <Route path="/provider/notifications" element={<ProviderDashboard />} />
            <Route path="/provider/settings" element={<ProviderDashboard />} />
          </Route>

          {/* Administrator workspace */}
          <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/scholarships" element={<AdminDashboard />} />
            <Route path="/admin/students" element={<AdminDashboard />} />
            <Route path="/admin/applicants" element={<Navigate to="/admin/students" replace />} />
            <Route path="/admin/providers" element={<AdminDashboard />} />
            <Route path="/admin/recommenders" element={<Navigate to="/admin/students" replace />} />
            <Route path="/admin/publication-requests" element={<AdminDashboard />} />
            <Route path="/admin/recommendations" element={<AdminDashboard />} />
            <Route path="/admin/applications" element={<AdminDashboard />} />
            <Route path="/admin/documents" element={<AdminDashboard />} />
            <Route path="/admin/categories" element={<AdminDashboard />} />
            <Route path="/admin/complaints" element={<AdminDashboard />} />
            <Route path="/admin/activity" element={<AdminDashboard />} />
            <Route path="/admin/logs" element={<Navigate to="/admin/activity" replace />} />
            <Route path="/admin/reports" element={<AdminDashboard />} />
            <Route path="/admin/settings" element={<AdminDashboard />} />
          </Route>

          {/* Anything unknown goes home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
