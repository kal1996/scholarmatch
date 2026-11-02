import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ScholarshipProviderPage() {
  const { isAuthenticated, isOrganizer } = useAuth();

  // Interactive reach estimator
  const [awardBudget, setAwardBudget] = useState(10000);
  const [targetDegree, setTargetDegree] = useState("BACHELOR");

  const estimatedReach = Math.min(
    15000,
    Math.round((awardBudget / 500) * (targetDegree === "BACHELOR" ? 1.4 : targetDegree === "MASTER" ? 1.1 : 0.8) * 12)
  );

  const [activeFaq, setActiveFaq] = useState(null);

  const faqs = [
    {
      q: "Is listing a scholarship on ScholarMatch free?",
      a: "Yes! Educational foundations, universities, charitable trusts, and corporate sponsors can list their scholarships and fellowships completely free of charge.",
    },
    {
      q: "Can we direct students to an external application portal?",
      a: "Absolutely. When creating your scholarship listing, you can provide an external application URL or allow students to apply directly through ScholarMatch with their verified profile and transcripts.",
    },
    {
      q: "How does the student matching system work?",
      a: "Our algorithm ranks and recommends your scholarship to students whose degree level, major/field of study, minimum GPA, and country match your exact eligibility requirements.",
    },
    {
      q: "How do we review applicants and their documents?",
      a: "Your organization portal includes a dedicated Applications Review Desk where you can examine candidate GPAs, academic histories, cover letters, and portfolio links, and update application statuses (Pending, Under Review, Accepted, Declined).",
    },
    {
      q: "How long does it take for a scholarship to go live?",
      a: "Once you create your organization profile and submit a scholarship listing, it goes live immediately and becomes visible across student search and recommendation engines.",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-indigo-950 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        <div className="animate-float absolute -top-24 -left-24 h-96 w-96 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="animate-float absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-accent-400/20 blur-3xl" style={{ animationDelay: "2s" }} />

        <div className="container-page relative z-10 text-center max-w-4xl mx-auto">
          <span className="chip bg-white/10 text-brand-200 border border-white/20 px-3.5 py-1.5 text-xs uppercase tracking-wider font-bold">
            For Foundations, Universities & Sponsors
          </span>

          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Fund the Future. Discover <span className="gradient-text bg-gradient-to-r from-amber-300 via-white to-brand-200 bg-clip-text text-transparent">Exceptional Scholars</span>.
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-brand-100 max-w-2xl mx-auto leading-relaxed">
            ScholarMatch empowers scholarship providers with intelligent candidate matching, automated applicant tracking, and direct access to high-achieving global students.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated && isOrganizer ? (
              <Link
                to="/provider/dashboard"
                className="btn-primary bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-base px-8 py-3.5 shadow-lift rounded-2xl"
              >
                Go to Provider Dashboard →
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="btn-primary bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-base px-8 py-3.5 shadow-lift rounded-2xl w-full sm:w-auto"
                >
                  Register as a Provider
                </Link>
                <Link
                  to="/login"
                  className="btn-secondary bg-white/10 hover:bg-white/20 text-white border-white/30 font-semibold text-base px-8 py-3.5 rounded-2xl w-full sm:w-auto"
                >
                  Provider Sign In
                </Link>
              </>
            )}
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/15 pt-8">
            <div>
              <p className="text-3xl font-extrabold text-white">50k+</p>
              <p className="text-xs text-brand-200 mt-0.5">Active Student Applicants</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-white">96%</p>
              <p className="text-xs text-brand-200 mt-0.5">Criteria Match Accuracy</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-white">$12M+</p>
              <p className="text-xs text-brand-200 mt-0.5">Scholarships Awarded</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-white">140+</p>
              <p className="text-xs text-brand-200 mt-0.5">Partner Institutions</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose ScholarMatch Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="container-page max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-2">
              Built for Impact & Scale
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Why leading scholarship organizers trust ScholarMatch
            </h3>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Eliminate manual paperwork, filter out unqualified submissions, and ensure every dollar of financial aid reaches high-potential students.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="card p-8 card-hover border-slate-200">
              <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mb-6 shadow-soft">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">
                Precision Academic Matching
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Define minimum GPA, target degree level (Diploma to PhD), specialized disciplines, and nationality. Our algorithm only directs eligible candidates to your program.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="card p-8 card-hover border-slate-200">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 shadow-soft">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">
                Unified Review Desk
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Examine candidate statements, verified transcripts, and external portfolios all in one workspace. Move candidates through Under Review, Accepted, or Declined stages effortlessly.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="card p-8 card-hover border-slate-200">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 shadow-soft">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">
                Brand Visibility & Trust
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Elevate your organization's mission and philanthropic initiatives with verified organization badges, rich custom profiles, and direct student outreach.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Reach Estimator Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-100 border-y border-slate-200">
        <div className="container-page max-w-4xl mx-auto">
          <div className="card p-8 sm:p-10 bg-white border-slate-200 shadow-lift">
            <div className="text-center max-w-xl mx-auto mb-8">
              <span className="chip bg-brand-50 text-brand-700 font-bold mb-2">
                Interactive Calculator
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Estimate Your Program Reach
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600">
                See how many qualified applicants in our active global database fit your scholarship parameters.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="label mb-0">Total Award Budget (USD)</label>
                    <span className="text-sm font-bold text-brand-600">
                      ${awardBudget.toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1000"
                    max="100000"
                    step="1000"
                    value={awardBudget}
                    onChange={(e) => setAwardBudget(Number(e.target.value))}
                    className="w-full accent-brand-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>$1,000</span>
                    <span>$50,000</span>
                    <span>$100,000+</span>
                  </div>
                </div>

                <div>
                  <label className="label">Target Degree Level</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: "BACHELOR", label: "Bachelor's" },
                      { key: "MASTER", label: "Master's" },
                      { key: "PHD", label: "PhD / Research" },
                    ].map((deg) => (
                      <button
                        key={deg.key}
                        type="button"
                        onClick={() => setTargetDegree(deg.key)}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                          targetDegree === deg.key
                            ? "bg-brand-600 text-white border-brand-600 shadow-soft"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {deg.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Estimated Card */}
              <div className="rounded-3xl bg-gradient-to-br from-brand-900 to-indigo-900 text-white p-6 sm:p-8 text-center flex flex-col justify-center shadow-lift">
                <span className="text-xs uppercase tracking-wider font-semibold text-brand-200">
                  Estimated Qualified Match Pool
                </span>
                <p className="text-4xl sm:text-5xl font-extrabold mt-3 text-amber-300">
                  ~{estimatedReach.toLocaleString()}
                </p>
                <p className="text-xs text-brand-100 mt-2">
                  Pre-screened scholars actively seeking opportunities in this category
                </p>

                <div className="mt-6 pt-4 border-t border-white/10">
                  <Link
                    to="/register"
                    className="btn-primary bg-emerald-500 hover:bg-emerald-600 text-white text-xs py-2.5 px-6 rounded-xl w-full"
                  >
                    Start Program Listing →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works for Providers */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="container-page max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-2">
              Simple 4-Step Process
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900">
              How to launch your scholarship on ScholarMatch
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card p-6 bg-slate-50 border-slate-200 relative">
              <span className="w-8 h-8 rounded-full bg-brand-600 text-white text-sm font-bold flex items-center justify-center mb-4">
                1
              </span>
              <h4 className="font-bold text-slate-900 mb-1">Create Profile</h4>
              <p className="text-xs text-slate-600 leading-5">
                Register as an organizer and tell us about your foundation, country, website, and mission.
              </p>
            </div>

            <div className="card p-6 bg-slate-50 border-slate-200 relative">
              <span className="w-8 h-8 rounded-full bg-brand-600 text-white text-sm font-bold flex items-center justify-center mb-4">
                2
              </span>
              <h4 className="font-bold text-slate-900 mb-1">Post Scholarship</h4>
              <p className="text-xs text-slate-600 leading-5">
                Set minimum GPA, eligible fields of study, degree levels, award amounts, and deadlines.
              </p>
            </div>

            <div className="card p-6 bg-slate-50 border-slate-200 relative">
              <span className="w-8 h-8 rounded-full bg-brand-600 text-white text-sm font-bold flex items-center justify-center mb-4">
                3
              </span>
              <h4 className="font-bold text-slate-900 mb-1">Review Applicants</h4>
              <p className="text-xs text-slate-600 leading-5">
                Access candidate submissions, read cover letters, and review academic qualifications in real-time.
              </p>
            </div>

            <div className="card p-6 bg-slate-50 border-slate-200 relative">
              <span className="w-8 h-8 rounded-full bg-brand-600 text-white text-sm font-bold flex items-center justify-center mb-4">
                4
              </span>
              <h4 className="font-bold text-slate-900 mb-1">Select & Award</h4>
              <p className="text-xs text-slate-600 leading-5">
                Notify awarded scholars, update application statuses, and track your educational impact.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200">
        <div className="container-page max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-2">
              Got Questions?
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900">
              Provider Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={faq.q}
                  className="card p-5 bg-white border-slate-200 cursor-pointer transition hover:border-brand-300"
                  onClick={() => setActiveFaq(isOpen ? null : index)}
                >
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="text-base font-bold text-slate-900">
                      {faq.q}
                    </h4>
                    <span className="text-brand-600 text-xl font-bold">
                      {isOpen ? "−" : "+"}
                    </span>
                  </div>
                  {isOpen && (
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-16 px-4 bg-gradient-to-r from-brand-800 to-indigo-900 text-white text-center">
        <div className="container-page max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to empower your next cohort of scholars?
          </h2>
          <p className="mt-4 text-base text-brand-200 max-w-xl mx-auto">
            Join hundreds of trusted educational foundations and universities who trust ScholarMatch for scholarship dissemination and selection.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="btn-primary bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-8 py-3.5 text-base rounded-2xl shadow-lift"
            >
              Get Started as a Provider
            </Link>
            <Link
              to="/scholarships"
              className="btn-secondary bg-white/10 hover:bg-white/20 text-white border-white/20 px-8 py-3.5 text-base rounded-2xl"
            >
              Browse Existing Scholarships
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
