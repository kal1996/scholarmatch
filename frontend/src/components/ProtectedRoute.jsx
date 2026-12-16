import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getHomePathForRole, useAuth } from "../context/AuthContext";

/*
  Guards pages by login and role.

  Usage in App.jsx (wraps many routes at once):

    <Route element={<ProtectedRoute roles={["STUDENT"]} />}>
      <Route path="/student/dashboard" element={<StudentDashboard />} />
    </Route>

  Or wrap a single page:

    <ProtectedRoute roles={["ADMIN"]}>
      <AdminPage />
    </ProtectedRoute>

  - Not logged in      -> redirected to /login (and sent back after login)
  - Wrong role         -> redirected to that user's own dashboard
  - No roles passed    -> any logged-in user is allowed
*/
function ProtectedRoute({ roles, children }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to={getHomePathForRole(user?.role)} replace />;
  }

  return children ? children : <Outlet />;
}

export default ProtectedRoute;
