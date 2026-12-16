import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function ProfileRing({ percent }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setShown(percent), 150);
    return () => clearTimeout(timer);
  }, [percent]);

  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 90 90" aria-hidden="true">
        <circle cx="45" cy="45" r={radius} fill="none" strokeWidth="8" className="stroke-slate-100" />
        <circle
          cx="45"
          cy="45"
          r={radius}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-brand-600 transition-all duration-700 ease-out"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-base font-extrabold text-slate-900">
        {percent}%
      </span>
    </div>
  );
}

export default function ProfileCompletionCard({ profile }) {
  const percent = Number(profile?.profileCompletion || 0);
  const missingItems = [
    !profile?.degreeLevel ? "Degree level" : null,
    !(profile?.fieldOfStudy || profile?.major) ? "Field of study" : null,
    profile?.gpa === null || profile?.gpa === undefined ? "GPA" : null,
    !profile?.graduationYear ? "Graduation year" : null,
    !profile?.preferredCountries?.length ? "Preferred country" : null,
    !profile?.isCvValidated ? "Validated CV / Resume" : null,
    !profile?.isTranscriptValidated ? "Readable academic transcript" : null,
  ].filter(Boolean);

  return (
    <section className="reveal card" style={{ "--delay": "260ms" }} aria-label="Profile Status">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-slate-900">Profile Readiness</h2>
        <span
          className={`badge ${
            percent === 100
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-brand-50 text-brand-700 border border-brand-200"
          }`}
        >
          {percent === 100 ? "Ready to Apply" : `${percent}% ready`}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <ProfileRing percent={percent} />
        <div>
          <p className="font-bold text-sm text-slate-900">
            {percent === 100 ? "All application requirements complete" : "Complete your application profile"}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {percent === 100
              ? "Your academic details and both required documents have passed readiness checks."
              : `${missingItems.length} requirement(s) remain before you can apply.`}
          </p>
        </div>
      </div>

      {missingItems.length > 0 && (
        <div className="mt-4 rounded-2xl border border-accent-200 bg-accent-50/70 p-3 text-xs text-accent-800">
          <p className="font-semibold">Still needed:</p>
          <p className="mt-0.5 text-slate-600">
            {missingItems.join(", ")}
          </p>
        </div>
      )}

      <div className="mt-4">
        <Link to="/student/academic" className="btn-secondary w-full py-2 text-xs font-bold">
          {percent === 100 ? "Review Profile & Documents" : "Complete Profile & Documents"}
        </Link>
      </div>
    </section>
  );
}
