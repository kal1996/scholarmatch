import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import api from "../api";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const strength = useMemo(() => {
    let score = 0;
    if (newPassword.length >= 8) score += 1;
    if (/[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword)) score += 1;
    if (/\d/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword)) score += 1;
    if (newPassword.length >= 12) score += 1;
    return score;
  }, [newPassword]);

  const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!token) {
      setError("Reset link is invalid or has expired.");
      return;
    }

    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${encodeURIComponent(token)}`, { newPassword });
      navigate("/login", {
        replace: true,
        state: { message: "Password updated successfully. You can now log in." },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Reset link is invalid or has expired."
      );
    } finally {
      setLoading(false);
    }
  }

  const strengthLabel =
    strength <= 1 ? "Weak" : strength === 2 ? "Fair" : strength === 3 ? "Good" : "Strong";
  const strengthWidth = `${Math.max(12, strength * 25)}%`;

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-[#F4F9FD] px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-sky-200/80 bg-white shadow-xl">
        <div className="h-1.5 bg-gradient-to-r from-sky-400 via-cyan-400 to-blue-500" />
        <div className="p-8 sm:p-10">
          <div className="text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60">
              <LockKeyhole className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Set a new password</h1>
            <p className="mt-2 text-xs text-slate-600">
              Choose a strong password you have not used before.
            </p>
          </div>

          {error && (
            <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="new-password" className="mb-1.5 block text-xs font-bold text-slate-700">
                New password
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showNew ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-2xl border border-sky-100 bg-slate-50 py-3 px-4 pr-11 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-200"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((visible) => !visible)}
                  aria-label={showNew ? "Hide new password" : "Show new password"}
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-sky-50 hover:text-sky-700"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {newPassword && (
                <div className="mt-2">
                  <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-slate-500">
                    <span>Password strength</span>
                    <span>{strengthLabel}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 transition-all"
                      style={{ width: strengthWidth }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-1.5 block text-xs font-bold text-slate-700">
                Confirm new password
              </label>
              <div className="relative">
                <input
                  id="confirm-password"
                  type={showConfirm ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter password"
                  className={`w-full rounded-2xl border bg-slate-50 py-3 px-4 pr-11 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-2 ${
                    confirmPassword
                      ? passwordsMatch
                        ? "border-emerald-300 focus:border-emerald-400 focus:ring-emerald-100"
                        : "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
                      : "border-sky-100 focus:border-sky-400 focus:ring-sky-200"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((visible) => !visible)}
                  aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"}
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-sky-50 hover:text-sky-700"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {confirmPassword && (
                <p className={`mt-1.5 flex items-center gap-1 text-[11px] font-bold ${passwordsMatch ? "text-emerald-700" : "text-rose-700"}`}>
                  {passwordsMatch ? <Check className="h-3.5 w-3.5" /> : null}
                  {passwordsMatch ? "Passwords match" : "Passwords do not match"}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 px-4 py-3 text-sm font-bold text-slate-900 shadow-md shadow-sky-200/60 transition hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating password...
                </>
              ) : (
                "Update Password"
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <Link to="/login" className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
