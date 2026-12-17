import { useState, useEffect } from "react";
import api from "../../../api";
import { COUNTRIES } from "../dashboard/constants";
import { useAuth } from "../../../context/AuthContext";

const AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&q=80",
];

const GENDERS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "NON_BINARY", label: "Non-binary" },
  { value: "OTHER", label: "Other" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" },
];

export default function ProfileView({ user, profile, onProfileUpdated, addToast, onNavigateTab }) {
  const { updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    dob: profile?.dob || "",
    gender: profile?.gender || "",
    nationality: profile?.nationality || "Ethiopia",
    country: profile?.country || profile?.residenceCountry || "Ethiopia",
    phone: profile?.phone || "",
    address: profile?.address || "",
    profilePicture: profile?.profilePicture || "",
    faydaId: user?.faydaId || "",
  });

  const [saving, setSaving] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState("");

  useEffect(() => {
    if (profile || user) {
      setForm((prev) => ({
        ...prev,
        name: user?.name || prev.name,
        email: user?.email || prev.email,
        dob: profile?.dob || prev.dob,
        gender: profile?.gender || prev.gender,
        nationality: profile?.nationality || prev.nationality || "Ethiopia",
        country: profile?.country || profile?.residenceCountry || prev.country || "Ethiopia",
        phone: profile?.phone || prev.phone,
        address: profile?.address || prev.address,
        profilePicture: profile?.profilePicture || prev.profilePicture,
        faydaId: user?.faydaId || prev.faydaId,
      }));
    }
  }, [profile, user]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);

    try {
      // 1. Update user account details (name, faydaId) if changed
      if (form.name !== user?.name || form.faydaId !== user?.faydaId) {
        const userRes = await api.put("/users/profile", {
          name: form.name,
          faydaId: form.faydaId,
        });
        if (userRes.data?.user && updateUser) {
          updateUser(userRes.data.user);
        }
      }

      // 2. Update Student Profile
      const res = await api.put("/student/profile", {
        phone: form.phone,
        country: form.country,
        residenceCountry: form.country,
        nationality: form.nationality,
        dob: form.dob,
        gender: form.gender,
        address: form.address,
        profilePicture: form.profilePicture,
      });

      if (onProfileUpdated) {
        onProfileUpdated(res.data?.profile);
      }

      addToast("Your personal profile has been updated successfully!", { type: "success" });
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to update profile.", { type: "error" });
    } finally {
      setSaving(false);
    }
  }

  function handleSelectAvatar(url) {
    setForm((prev) => ({ ...prev, profilePicture: url }));
    setAvatarModalOpen(false);
    addToast("Profile picture updated. Click 'Save Changes' to confirm.");
  }

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      {/* Quick Jump to Academic Profile */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-gradient-to-r from-brand-50 to-indigo-50 border border-brand-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-brand-600 font-bold text-xs uppercase tracking-wider">🎓 Academic Credentials</span>
          </div>
          <p className="text-xs text-slate-700 mt-1">
            University: <span className="font-semibold text-slate-900">{profile?.university || "Not set"}</span> &bull; Major: <span className="font-semibold text-slate-900">{profile?.major || "Not set"}</span> &bull; GPA: <span className="font-semibold text-slate-900">{profile?.gpa ?? "Not set"}</span>
          </p>
        </div>
        {onNavigateTab && (
          <button
            type="button"
            onClick={() => onNavigateTab("academic")}
            className="btn-primary text-xs py-2 px-4 whitespace-nowrap self-start sm:self-center"
          >
            Manage Academic & GPA &rarr;
          </button>
        )}
      </div>

      {/* Header */}
      <div className="rounded-3xl border border-sky-200/80 bg-gradient-to-r from-sky-50 via-cyan-50/70 to-blue-50 p-8 text-slate-900 shadow-soft">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative group">
            {form.profilePicture ? (
              <img
                src={form.profilePicture}
                alt="Profile"
                className="h-24 w-24 rounded-3xl object-cover ring-4 ring-white/20 shadow-xl"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-3xl font-extrabold text-white shadow-xl ring-4 ring-white/20">
                {(form.name || "S").charAt(0).toUpperCase()}
              </div>
            )}
            <button
              type="button"
              onClick={() => setAvatarModalOpen(true)}
              className="absolute -bottom-2 -right-2 rounded-xl bg-white p-2 text-slate-700 shadow-md hover:bg-slate-50 transition"
              title="Change profile picture"
            >
              📷
            </button>
          </div>

          <div className="text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-2xl font-bold">{form.name || "Student"}</h2>
              {user?.faydaId ? (
                <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                  ✓ Fayda Verified: {user.faydaId}
                </span>
              ) : (
                <span className="rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-0.5 text-xs font-semibold text-amber-300">
                  Standard Account
                </span>
              )}
            </div>
            <p className="text-slate-600 text-sm mt-1">{form.email}</p>
            <p className="text-xs text-brand-300 mt-2">
              Keep your personal information accurate to streamline scholarship applications.
            </p>
          </div>
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-lg font-bold text-slate-900">Personal Information</h3>
          <p className="text-xs text-slate-500 mt-0.5">Basic identity and contact details</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Full Name */}
          <div>
            <label className="label" htmlFor="name">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="input"
              placeholder="e.g. Abebe Bikila"
            />
          </div>

          {/* Email Address */}
          <div>
            <label className="label" htmlFor="email">
              Email Address <span className="text-slate-400">(Account primary)</span>
            </label>
            <input
              id="email"
              type="email"
              name="email"
              value={form.email}
              disabled
              className="input bg-slate-50 text-slate-500 cursor-not-allowed"
            />
          </div>

          {/* Date of Birth */}
          <div>
            <label className="label" htmlFor="dob">
              Date of Birth <span className="text-red-500">*</span>
            </label>
            <input
              id="dob"
              type="date"
              name="dob"
              value={form.dob}
              onChange={handleChange}
              className="input"
            />
          </div>

          {/* Gender */}
          <div>
            <label className="label" htmlFor="gender">
              Gender <span className="text-slate-400">(Optional)</span>
            </label>
            <select
              id="gender"
              name="gender"
              value={form.gender}
              onChange={handleChange}
              className="input"
            >
              <option value="">Select gender</option>
              {GENDERS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          {/* Nationality */}
          <div>
            <label className="label" htmlFor="nationality">
              Nationality <span className="text-red-500">*</span>
            </label>
            <select
              id="nationality"
              name="nationality"
              value={form.nationality}
              onChange={handleChange}
              className="input"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Country of Residence */}
          <div>
            <label className="label" htmlFor="country">
              Country of Residence <span className="text-red-500">*</span>
            </label>
            <select
              id="country"
              name="country"
              value={form.country}
              onChange={handleChange}
              className="input"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Contact Phone */}
          <div>
            <label className="label" htmlFor="phone">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+251 911 223344"
              className="input"
            />
          </div>

          {/* Ethiopian Fayda ID */}
          <div>
            <label className="label" htmlFor="faydaId">
              Ethiopian Fayda ID (Digital ID)
            </label>
            <input
              id="faydaId"
              type="text"
              name="faydaId"
              value={form.faydaId}
              onChange={handleChange}
              placeholder="1234 5678 9012"
              className="input"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Provides trusted national credential verification for Ethiopian students.
            </p>
          </div>

          {/* Physical Address */}
          <div className="sm:col-span-2">
            <label className="label" htmlFor="address">
              Physical Address / City / Subcity
            </label>
            <input
              id="address"
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="e.g. Bole Subcity, Woreda 03, Addis Ababa, Ethiopia"
              className="input"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary px-6 py-2.5"
          >
            {saving ? "Saving Changes..." : "Save Profile Details"}
          </button>
        </div>
      </form>

      {/* Avatar Picker Modal */}
      {avatarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-lift border border-slate-200 animate-pop space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Choose Profile Picture</h3>
              <button
                type="button"
                onClick={() => setAvatarModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 rounded-lg p-1"
              >
                ✕
              </button>
            </div>

            <div>
              <p className="text-xs text-slate-500 mb-3">Select from preset student avatars:</p>
              <div className="flex flex-wrap gap-3">
                {AVATARS.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelectAvatar(url)}
                    className="relative rounded-2xl overflow-hidden ring-2 hover:ring-brand-500 transition focus:outline-none"
                  >
                    <img src={url} alt={`Avatar ${i}`} className="w-16 h-16 object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <label className="label" htmlFor="customAvatarUrl">Or paste an image URL:</label>
              <div className="flex gap-2">
                <input
                  id="customAvatarUrl"
                  type="url"
                  value={customAvatarUrl}
                  onChange={(e) => setCustomAvatarUrl(e.target.value)}
                  placeholder="https://example.com/my-photo.jpg"
                  className="input text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customAvatarUrl) handleSelectAvatar(customAvatarUrl);
                  }}
                  className="btn-primary text-xs shrink-0"
                >
                  Use URL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
