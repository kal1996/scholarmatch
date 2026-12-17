import { useState, useEffect } from "react";
import api from "../../../api";
import { EDUCATION_LEVELS, COMMON_MAJORS, COUNTRIES } from "../dashboard/constants";

const DESTINATION_PREFERENCES = [
  "Worldwide / Any Destination",
  "North America (USA, Canada)",
  "Europe (Germany, UK, France, Netherlands)",
  "East Africa & Africa (Ethiopia, Kenya, Rwanda, South Africa)",
  "Asia & Pacific (Japan, South Korea, China, Australia)",
  "Middle East & Gulf",
];

export default function AcademicView({ profile, onProfileUpdated, addToast, onNavigateTab }) {
  const [form, setForm] = useState({
    degreeLevel: profile?.degreeLevel || "BACHELOR",
    university: profile?.university || "",
    major: profile?.major || "",
    gpa: profile?.gpa !== undefined && profile?.gpa !== null ? profile.gpa : "",
    graduationYear: profile?.graduationYear || new Date().getFullYear() + 1,
    achievements: profile?.achievements || "",
    destinationPreference: profile?.destinationPreference || "Worldwide / Any Destination",
    targetCountry: profile?.targetCountry || "",
    financialNeed: profile?.financialNeed || "NOT_SPECIFIED",
    language: profile?.language || "Amharic, English",
    skills: profile?.skills || "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm((prev) => ({
        ...prev,
        degreeLevel: profile.degreeLevel || prev.degreeLevel || "BACHELOR",
        university: profile.university || prev.university,
        major: profile.major || prev.major,
        gpa: profile.gpa !== undefined && profile.gpa !== null ? profile.gpa : prev.gpa,
        graduationYear: profile.graduationYear || prev.graduationYear,
        achievements: profile.achievements || prev.achievements,
        destinationPreference: profile.destinationPreference || prev.destinationPreference,
        targetCountry: profile.targetCountry || prev.targetCountry,
        financialNeed: profile.financialNeed || prev.financialNeed,
        language: profile.language || prev.language,
        skills: profile.skills || prev.skills,
      }));
    }
  }, [profile]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);

    const parsedGpa = form.gpa !== "" ? Number(form.gpa) : null;
    if (parsedGpa !== null && (parsedGpa < 0 || parsedGpa > 4.0)) {
      addToast("GPA must be between 0.0 and 4.0.", { type: "error" });
      setSaving(false);
      return;
    }

    try {
      const res = await api.put("/student/profile", {
        degreeLevel: form.degreeLevel,
        university: form.university,
        major: form.major,
        gpa: parsedGpa,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : null,
        achievements: form.achievements,
        destinationPreference: form.destinationPreference,
        targetCountry: form.targetCountry,
        financialNeed: form.financialNeed,
        language: form.language,
        skills: form.skills,
      });

      if (onProfileUpdated) {
        onProfileUpdated(res.data?.profile);
      }

      addToast("Academic information saved! Your scholarship matches have been re-calculated.", {
        type: "success",
      });
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to update academic profile.", { type: "error" });
    } finally {
      setSaving(false);
    }
  }

  // GPA standing badge calculation
  const numericGpa = Number(form.gpa);
  let gpaBadge = null;
  if (!Number.isNaN(numericGpa) && numericGpa > 0) {
    if (numericGpa >= 3.8) {
      gpaBadge = { label: "Exceptional (Top 5%)", className: "bg-emerald-100 text-emerald-800" };
    } else if (numericGpa >= 3.5) {
      gpaBadge = { label: "High Distinction", className: "bg-sky-100 text-sky-800" };
    } else if (numericGpa >= 3.0) {
      gpaBadge = { label: "Strong Academic Standing", className: "bg-amber-100 text-amber-800" };
    } else {
      gpaBadge = { label: "Eligible for General Grants", className: "bg-slate-100 text-slate-700" };
    }
  }

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      {/* Quick Jump to Personal Profile */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-gradient-to-r from-slate-50 to-indigo-50 border border-slate-200/80 shadow-xs">
        <div>
          <span className="text-indigo-600 font-bold text-xs uppercase tracking-wider">🪪 Identity & Verification</span>
          <p className="text-xs text-slate-700 mt-1">
            Country: <span className="font-semibold text-slate-900">{profile?.country || "Ethiopia"}</span> &bull; Phone: <span className="font-semibold text-slate-900">{profile?.phone || "Not set"}</span> &bull; Fayda: <span className="font-semibold text-slate-900">{profile?.user?.faydaId || "Not verified"}</span>
          </p>
        </div>
        {onNavigateTab && (
          <button
            type="button"
            onClick={() => onNavigateTab("profile")}
            className="btn-secondary text-xs py-2 px-4 whitespace-nowrap self-start sm:self-center"
          >
            Edit Personal Profile &rarr;
          </button>
        )}
      </div>

      {/* Banner */}
      <div className="rounded-3xl border border-sky-200/80 bg-gradient-to-r from-sky-50 via-cyan-50/70 to-blue-50 p-8 text-slate-900 shadow-soft">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="rounded-full border border-sky-200 bg-white/70 px-3 py-1 text-xs font-semibold text-sky-700">
              Matching Engine Data
            </span>
            <h2 className="text-2xl font-bold mt-2">Academic Information & Credentials</h2>
            <p className="text-sm text-slate-600 mt-1 max-w-xl">
              ScholarMatch uses your GPA, field of study, and education level to match you with verified grants and fully-funded scholarships worldwide.
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-4 text-center shrink-0 min-w-36">
            <span className="text-xs text-sky-700 block">Current GPA</span>
            <span className="text-3xl font-extrabold text-slate-900">
              {form.gpa ? Number(form.gpa).toFixed(2) : "—"}
            </span>
            <span className="text-xs text-slate-500 block">out of 4.00</span>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Education & Qualifications</h3>
            <p className="text-xs text-slate-500 mt-0.5">Manage your grades, degree level, and university</p>
          </div>
          {gpaBadge && (
            <span className={`text-xs px-3 py-1 rounded-full font-bold ${gpaBadge.className}`}>
              {gpaBadge.label}
            </span>
          )}
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Current Education Level */}
          <div>
            <label className="label" htmlFor="degreeLevel">
              Current Education Level <span className="text-red-500">*</span>
            </label>
            <select
              id="degreeLevel"
              name="degreeLevel"
              value={form.degreeLevel}
              onChange={handleChange}
              required
              className="input font-medium"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>
                  {lvl.label} ({lvl.desc})
                </option>
              ))}
            </select>
          </div>

          {/* School / University Name */}
          <div>
            <label className="label" htmlFor="university">
              School / University Name <span className="text-red-500">*</span>
            </label>
            <input
              id="university"
              type="text"
              name="university"
              value={form.university}
              onChange={handleChange}
              required
              placeholder="e.g. Addis Ababa University, Hawassa University"
              className="input"
            />
          </div>

          {/* Field of Study */}
          <div>
            <label className="label" htmlFor="major">
              Field of Study (Major) <span className="text-red-500">*</span>
            </label>
            <input
              id="major"
              type="text"
              name="major"
              value={form.major}
              onChange={handleChange}
              required
              list="majors-list"
              placeholder="e.g. Software Engineering, Medicine, Economics"
              className="input"
            />
            <datalist id="majors-list">
              {COMMON_MAJORS.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </div>

          {/* GPA / Academic Score */}
          <div>
            <div className="flex items-center justify-between">
              <label className="label" htmlFor="gpa">
                GPA / Academic Results (Scale 0.0 - 4.0) <span className="text-red-500">*</span>
              </label>
            </div>
            <input
              id="gpa"
              type="number"
              step="0.01"
              min="0"
              max="4.0"
              name="gpa"
              value={form.gpa}
              onChange={handleChange}
              required
              placeholder="e.g. 3.85"
              className="input"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Minimum GPA is verified against scholarship prerequisites.
            </p>
          </div>

          {/* Graduation Year */}
          <div>
            <label className="label" htmlFor="graduationYear">
              Graduation Year <span className="text-red-500">*</span>
            </label>
            <input
              id="graduationYear"
              type="number"
              min="2020"
              max="2035"
              name="graduationYear"
              value={form.graduationYear}
              onChange={handleChange}
              required
              className="input"
            />
          </div>

          {/* Study Destination Preference */}
          <div>
            <label className="label" htmlFor="destinationPreference">
              Study Destination Preference
            </label>
            <select
              id="destinationPreference"
              name="destinationPreference"
              value={form.destinationPreference}
              onChange={handleChange}
              className="input"
            >
              {DESTINATION_PREFERENCES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="targetCountry">
              Target Country
            </label>
            <input
              id="targetCountry"
              type="text"
              name="targetCountry"
              value={form.targetCountry}
              onChange={handleChange}
              placeholder="e.g. Germany, USA, Ethiopia"
              className="input"
            />
          </div>

          <div>
            <label className="label" htmlFor="financialNeed">
              Financial Need
            </label>
            <select
              id="financialNeed"
              name="financialNeed"
              value={form.financialNeed}
              onChange={handleChange}
              className="input"
            >
              <option value="NOT_SPECIFIED">Prefer not to specify</option>
              <option value="HIGH">High financial need</option>
              <option value="MEDIUM">Moderate financial need</option>
              <option value="LOW">Low financial need</option>
            </select>
          </div>

          {/* Languages */}
          <div>
            <label className="label" htmlFor="language">
              Language Proficiencies
            </label>
            <input
              id="language"
              type="text"
              name="language"
              value={form.language}
              onChange={handleChange}
              placeholder="e.g. Amharic (Native), English (Fluent), French"
              className="input"
            />
          </div>

          {/* Key Skills */}
          <div>
            <label className="label" htmlFor="skills">
              Technical & Soft Skills
            </label>
            <input
              id="skills"
              type="text"
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="e.g. Python, AI, Research, Leadership, Teamwork"
              className="input"
            />
          </div>

          {/* Academic Achievements */}
          <div className="sm:col-span-2">
            <label className="label" htmlFor="achievements">
              Academic Achievements & Honors
            </label>
            <textarea
              id="achievements"
              name="achievements"
              rows="3"
              value={form.achievements}
              onChange={handleChange}
              placeholder="List awards, Dean's list distinctions, published papers, Olympiad prizes, or leadership honors..."
              className="input resize-y"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              These achievements will be highlighted to scholarship providers reviewing your applications.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onNavigateTab("recommendations")}
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            ← View matched scholarships for your GPA
          </button>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary px-6 py-2.5"
          >
            {saving ? "Saving..." : "Save Academic Information"}
          </button>
        </div>
      </form>
    </div>
  );
}
