import { Link } from "react-router-dom";

function ScholarshipCard({ scholarship }) {
  const deadline = new Date(scholarship.deadline).toLocaleDateString();

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-600">
            {scholarship.provider}
          </p>

          <h2 className="mt-1 text-xl font-bold text-gray-900">
            {scholarship.title}
          </h2>
        </div>

        {scholarship.isActive && (
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            Active
          </span>
        )}
      </div>

      <p className="mb-5 line-clamp-3 text-sm leading-6 text-gray-600">
        {scholarship.description}
      </p>

      <div className="mb-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-gray-500">Country</p>
          <p className="font-semibold text-gray-900">
            {scholarship.country || "Not specified"}
          </p>
        </div>

        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-gray-500">Degree</p>
          <p className="font-semibold text-gray-900">
            {scholarship.degreeLevel || "Any"}
          </p>
        </div>

        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-gray-500">Field</p>
          <p className="font-semibold text-gray-900">
            {scholarship.fieldOfStudy || "Any"}
          </p>
        </div>

        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-gray-500">Deadline</p>
          <p className="font-semibold text-gray-900">{deadline}</p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 pt-4">
        <div>
          {scholarship.fundingAmount ? (
            <p className="font-bold text-gray-900">
              {scholarship.fundingAmount.toLocaleString()}{" "}
              {scholarship.currency || ""}
            </p>
          ) : (
            <p className="text-sm text-gray-500">Funding not specified</p>
          )}
        </div>

        <Link
          to={`/scholarships/${scholarship.id}`}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}

export default ScholarshipCard;