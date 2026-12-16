import { useState } from "react";
import api from "../../../api";
import { readApiError } from "../providerConstants";

export default function ProviderSettingsView({
  user,
  profile,
  onToast,
}) {
  // Notification states
  const [notifyOnNewApp, setNotifyOnNewApp] = useState(true);
  const [notifyWeeklyDigest, setNotifyWeeklyDigest] = useState(true);
  const [notifyDeadlineAlerts, setNotifyDeadlineAlerts] = useState(true);

  // Password update form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  function handleNotificationToggle(setter, name) {
    setter((prev) => {
      const next = !prev;
      onToast(`Preference for "${name}" updated.`);
      return next;
    });
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!passwordForm.currentPassword) {
      setPasswordError("Current password is required.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordLoading(true);

    try {
      await api.put("/users/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      setPasswordSuccess("Password updated successfully.");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      onToast("Password updated successfully.");
    } catch (err) {
      setPasswordError(readApiError(err, "Failed to change password."));
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Settings Header */}
      <div className="card p-6 bg-white border-slate-200">
        <h2 className="text-xl font-bold text-slate-900">
          Provider Portal Settings
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Configure notification preferences, account credentials, and platform alerts.
        </p>
      </div>

      {/* Notification Preferences */}
      <div className="card p-6 bg-white border-slate-200 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Email & In-App Notification Preferences
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose what events trigger email alerts to your organization inbox
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          <div className="py-4 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-800">
                New Applicant Alerts
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Receive an immediate notification whenever a student submits a scholarship application
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notifyOnNewApp}
                onChange={() =>
                  handleNotificationToggle(setNotifyOnNewApp, "New Applicant Alerts")
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600" />
            </label>
          </div>

          <div className="py-4 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-800">
                Weekly Applicant Digest
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                A summary of candidate metrics, pending reviews, and program traffic sent every Monday
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notifyWeeklyDigest}
                onChange={() =>
                  handleNotificationToggle(setNotifyWeeklyDigest, "Weekly Applicant Digest")
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600" />
            </label>
          </div>

          <div className="py-4 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-800">
                Deadline Approaching Reminders
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Alerts 7 days and 24 hours prior to program deadline to help wrap up candidate selections
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notifyDeadlineAlerts}
                onChange={() =>
                  handleNotificationToggle(setNotifyDeadlineAlerts, "Deadline Alerts")
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600" />
            </label>
          </div>
        </div>
      </div>

      {/* Account Security & Password Update */}
      <div className="card p-6 bg-white border-slate-200 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Account Security & Password
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Keep your provider account secure with a strong password
          </p>
        </div>

        {passwordError && (
          <div className="p-3 text-xs sm:text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
            {passwordError}
          </div>
        )}

        {passwordSuccess && (
          <div className="p-3 text-xs sm:text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl">
            {passwordSuccess}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
          <div>
            <label className="label" htmlFor="currentPassword">
              Current Password
            </label>
            <input
              id="currentPassword"
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
              }
              className="input text-xs sm:text-sm"
              placeholder="••••••••"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="newPassword">
                New Password
              </label>
              <input
                id="newPassword"
                type="password"
                required
                minLength={8}
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                }
                className="input text-xs sm:text-sm"
                placeholder="Min 8 characters"
              />
            </div>

            <div>
              <label className="label" htmlFor="confirmPassword">
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                className="input text-xs sm:text-sm"
                placeholder="Repeat password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="btn-primary text-xs px-5 py-2.5"
          >
            {passwordLoading ? "Updating Password..." : "Update Password"}
          </button>
        </form>
      </div>

      {/* Account Info Card */}
      <div className="card p-6 bg-slate-50 border-slate-200 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Account Registry Information
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-slate-400 block">Account Role</span>
            <span className="font-bold text-slate-900">ORGANIZER (Provider)</span>
          </div>
          <div>
            <span className="text-slate-400 block">Registered Email</span>
            <span className="font-semibold text-slate-900">{user?.email}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Organization Name</span>
            <span className="font-semibold text-slate-900">
              {profile?.organizationName || "Pending Setup"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
