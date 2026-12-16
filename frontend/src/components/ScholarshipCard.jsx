import { Link } from "react-router-dom";

const DEGREE_LABELS = {
  DIPLOMA: "Diploma",
  BACHELOR: "Bachelor's",
  MASTER: "Master's",
  PHD: "PhD",
};

export default function ScholarshipCard({ scholarship }) {
  const deadline = new Date(scholarship.deadline).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const providerName =
    scholarship.organizer?.organizationName || scholarship.provider || "Foundation";

  return (
    <div className="card card-hover group flex flex-col justify-between border-slate-200/90 bg-white relative overflow-hidden p-6 transition-all">
      {scholarship.imageURL && (
        <img
          src={scholarship.imageURL}
          alt=""
          className="-mx-6 -mt-6 mb-5 h-36 w-[calc(100%+3rem)] object-cover"
        />
      )}
      {/* Top Stripe */}
      <div
        className={`h-1.5 absolute top-0 left-0 right-0 ${
          scholarship.isActive ? "bg-emerald-500" : "bg-slate-300"
        }`}
      />

      <div>
        {/* Header: Provider badge & active status */}
        <div className="mb-3 flex items-center justify-between gap-2 pt-1">
          <Link
            to={`/scholarships?provider=${encodeURIComponent(providerName)}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 transition truncate max-w-[200px]"
            title={`View all scholarships by ${providerName}`}
          >
            <span className="w-5 h-5 rounded-md bg-blue-50 text-blue-700 flex items-center justify-center text-[10px] shrink-0 font-extrabold transition-colors">
              {providerName.charAt(0).toUpperCase()}
            </span>
            <span className="truncate">{providerName}</span>
          </Link>

          {scholarship.isActive ? (
            <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0">
              ● Active
            </span>
          ) : (
            <span className="chip bg-slate-100 text-slate-500 text-[10px] font-semibold shrink-0">
              Closed
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-slate-900 line-clamp-2 transition-colors group-hover:text-blue-700">
          <Link to={`/scholarships/${scholarship.id}`}>{scholarship.title}</Link>
        </h3>

        {/* Description */}
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
          {scholarship.description}
        </p>

        {/* Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5 text-xs">
          {scholarship.degreeLevel && (
            <span className="chip bg-blue-50 text-blue-700 font-semibold">
              {DEGREE_LABELS[scholarship.degreeLevel] || scholarship.degreeLevel}
            </span>
          )}
          {scholarship.fieldOfStudy && (
            <span className="chip bg-slate-100 text-slate-700">
              {scholarship.fieldOfStudy}
            </span>
          )}
          {scholarship.country && (
            <span className="chip bg-slate-100 text-slate-700">
              📍 {scholarship.country}
            </span>
          )}
          {scholarship.minimumGPA && (
            <span className="chip bg-emerald-50 text-emerald-700 font-bold">
              GPA {Number(scholarship.minimumGPA).toFixed(1)}+
            </span>
          )}
        </div>

        {/* Key Facts Box */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 p-3 text-xs transition-colors group-hover:bg-blue-50/60">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">
              Award Funding
            </span>
            <span className="font-extrabold text-slate-900 text-sm">
              {scholarship.fundingAmount
                ? `${scholarship.fundingAmount.toLocaleString()} ${
                    scholarship.currency || "USD"
                  }`
                : "Not specified"}
            </span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">
              Deadline
            </span>
            <span className="font-semibold text-slate-700 text-xs">
              {deadline}
            </span>
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-400">
          Verified Opportunity
        </span>

        <Link
          to={`/scholarships/${scholarship.id}`}
          className="btn-primary text-xs px-4 py-2 bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 active:bg-blue-800"
        >
          View Details →
        </Link>
      </div>
    </div>
  );
}
