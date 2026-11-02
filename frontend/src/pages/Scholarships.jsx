import { useEffect, useState } from "react";
import api from "../api";
import ScholarshipCard from "../components/ScholarshipCard";

function Scholarships() {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadScholarships() {
      try {
        const response = await api.get("/scholarships");

        setScholarships(response.data.scholarships);
      } catch (err) {
        console.error(err);

        setError(
          err.response?.data?.message ||
            "Unable to load scholarships."
        );
      } finally {
        setLoading(false);
      }
    }

    loadScholarships();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-lg text-gray-600">
          Loading scholarships...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="rounded-xl bg-red-50 p-6 text-center text-red-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-600">
            Find Your Opportunity
          </p>

          <h1 className="text-4xl font-bold text-gray-900">
            Scholarships
          </h1>

          <p className="mt-3 max-w-2xl text-gray-600">
            Discover scholarship opportunities that can help
            support your education and future career.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        {scholarships.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              No scholarships available
            </h2>

            <p className="mt-2 text-gray-600">
              Please check again later for new opportunities.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-gray-600">
                <span className="font-semibold text-gray-900">
                  {scholarships.length}
                </span>{" "}
                scholarships available
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {scholarships.map((scholarship) => (
                <ScholarshipCard
                  key={scholarship.id}
                  scholarship={scholarship}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default Scholarships;