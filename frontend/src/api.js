import axios from "axios";

// Change this in frontend/.env with: VITE_API_URL=http://localhost:3001/api
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

const api = axios.create({
  baseURL: API_URL,
});

// ------------------------------------------------------------
// Before every request: attach the saved login token.
// The backend expects:  Authorization: Bearer <token>
// ------------------------------------------------------------
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ------------------------------------------------------------
// After every response: if the token is invalid or expired (401),
// clear the saved session and tell the app (AuthContext listens
// for the "auth:expired" event and sends the user to /login).
// Login and register also return 401/409 for wrong details, so
// those requests are skipped.
// ------------------------------------------------------------
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthRequest = url.includes("/auth/");

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:expired"));
    }

    return Promise.reject(error);
  }
);

export default api;