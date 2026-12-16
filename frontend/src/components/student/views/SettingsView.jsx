import { useState } from "react";
import api from "../../../api";

export default function SettingsView({ user, addToast }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Notification Preferences (stored in localStorage)
  const [emailAlerts, setEmailAlerts] = useState(() => {
    try {
      const val = localStorage.getItem("setting_email_alerts");
      return val !== null ? JSON.parse(val) : true;
    } catch {
      return true;
    }
  });

  const [deadlineReminders, setDeadlineReminders] = useState(() => {
    try {
      const val = localStorage.getItem("setting_deadline_reminders");
      return val !== null ? JSON.parse(val) : true;
    } catch {
      return true;
    }
  });

  const [weeklyDigest, setWeeklyDigest] = useState(() => {
    try {
      const val = localStorage.getItem("setting_weekly_digest");
      return val !== null ? JSON.parse(val) : false;
    } catch {
      return false;
    }
  });

  function handleToggleSetting(key, val, setter) {
    setter(val);
    try {
      localStorage.setItem(`setting_${key}`, JSON.stringify(val));
    } catch {
      // ignore
    }
    addToast("Preference saved.");
  }

  // Password strength
  const hasMinLength = newPassword.length >= 8;
  const hasNumber = /\d/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const isMatch = newPassword && newPassword === confirmPassword;

  async function handlePasswordSubmit(e) {
    e.preventDefault();

    if (!hasMinLength) {
      addToast("New password must be at least 8 characters long.", { type: "error" });
      return;
    }

    if (newPassword !== confirmPassword) {
      addToast("New passwords do not match.", { type: "error" });
      return;
    }

    setSavingPassword(true);

    try {
      await api.put("/users/change-password", {
        currentPassword,
        newPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      addToast("Password changed successfully!", { type: "success" });
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to change password.", { type: "error" });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      {/* Header */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Account & Security Settings</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your credentials, notification preferences, and account privacy
        </p>
      </div>

      {/* Account Info Summary */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900">Account Credentials</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Account Email</span>
            <span className="text-xs font-bold text-slate-900">{user?.email}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Account Role</span>
            <span className="text-xs font-bold text-brand-600">Verified Student</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Ethiopian Fayda ID</span>
            <span className="text-xs font-bold text-emerald-700">
              {user?.faydaId ? `✓ ${user.faydaId}` : "Not linked"}
            </span>
          </div>
        </div>
      </div>

      {/* Change Password Card */}
      <form onSubmit={handlePasswordSubmit} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900">Change Password</h3>
          <p className="text-xs text-slate-500 mt-0.5">Update your password to keep your student account secure</p>
        </div>

        <div className="space-y-4 max-w-lg">
          <div>
            <label className="label" htmlFor="currentPassword">
              Current Password <span className="text-red-500">*</span>
            </label>
            <input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="input text-xs"
              placeholder="Enter current password"
            />
          </div>

          <div>
            <label className="label" htmlFor="newPassword">
              New Password <span className="text-red-500">*</span>
            </label>
            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="input text-xs"
              placeholder="At least 8 characters"
            />

            {/* Password Requirement Checklist */}
            {newPassword && (
              <div className="mt-2 space-y-1 text-[11px]">
                <div className={`flex items-center gap-1.5 ${hasMinLength ? "text-emerald-600 font-bold" : "text-slate-400"}`}>
                  <span>{hasMinLength ? "✓" : "○"}</span> At least 8 characters
                </div>
                <div className={`flex items-center gap-1.5 ${hasNumber ? "text-emerald-600 font-bold" : "text-slate-400"}`}>
                  <span>{hasNumber ? "✓" : "○"}</span> Includes a number
                </div>
                <div className={`flex items-center gap-1.5 ${hasSpecial ? "text-emerald-600 font-bold" : "text-slate-400"}`}>
                  <span>{hasSpecial ? "✓" : "○"}</span> Includes special symbol (!@#$)
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="label" htmlFor="confirmPassword">
              Confirm New Password <span className="text-red-500">*</span>
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="input text-xs"
              placeholder="Re-type new password"
            />
            {confirmPassword && !isMatch && (
              <p className="text-[11px] text-red-500 mt-1">Passwords do not match.</p>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={savingPassword || !currentPassword || !newPassword || !isMatch}
            className="btn-primary text-xs px-5 py-2.5"
          >
            {savingPassword ? "Updating Password..." : "Update Password"}
          </button>
        </div>
      </form>

      {/* Notification Preferences */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900">Notification Preferences</h3>
          <p className="text-xs text-slate-500 mt-0.5">Control which emails and alerts you receive</p>
        </div>

        <div className="space-y-4">
          <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer">
            <div>
              <span className="text-xs font-bold text-slate-900 block">Application Status Alerts</span>
              <span className="text-[11px] text-slate-500 block">Instant notification when a provider reviews or updates your application</span>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => handleToggleSetting("email_alerts", e.target.checked, setEmailAlerts)}
              className="h-4 w-4 rounded text-brand-600 focus:ring-brand-500"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer">
            <div>
              <span className="text-xs font-bold text-slate-900 block">Impending Deadline Reminders</span>
              <span className="text-[11px] text-slate-500 block">Reminders 7 days and 24 hours before saved scholarship deadlines</span>
            </div>
            <input
              type="checkbox"
              checked={deadlineReminders}
              onChange={(e) => handleToggleSetting("deadline_reminders", e.target.checked, setDeadlineReminders)}
              className="h-4 w-4 rounded text-brand-600 focus:ring-brand-500"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer">
            <div>
              <span className="text-xs font-bold text-slate-900 block">Weekly Matches Digest</span>
              <span className="text-[11px] text-slate-500 block">Weekly email summarizing new scholarships matching your GPA and major</span>
            </div>
            <input
              type="checkbox"
              checked={weeklyDigest}
              onChange={(e) => handleToggleSetting("weekly_digest", e.target.checked, setWeeklyDigest)}
              className="h-4 w-4 rounded text-brand-600 focus:ring-brand-500"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
