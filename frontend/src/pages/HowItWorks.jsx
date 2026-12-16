import { useState } from "react";
import { Link } from "react-router-dom";

export default function HowItWorks() {
  const [activeRoleTab, setActiveRoleTab] = useState("student");

  const workflowSteps = [
    {
      step: 1,
      title: "User Registration",
      desc: "Users self-register as a Student or Scholarship Provider. Each account is secured with hashed passwords and optional Fayda National ID verification.",
      badge: "Account Setup",
    },
    {
      step: 2,
      title: "Authentication & Role Redirection",
      desc: "Upon logging in, our RBAC engine directs each user to their role-specific dashboard with protected navigation routes, personal metrics, and action centers.",
      badge: "Authentication",
    },
    {
      step: 3,
      title: "Provider Verification",
      desc: "Scholarship-offering foundations and universities submit organizational details and verification charters. System administrators review and approve them before opportunities go live.",
      badge: "Security & Trust",
    },
    {
      step: 4,
      title: "Scholarship Creation",
      desc: "Verified providers define eligibility criteria (minimum GPA, study field, degree level), benefits, financial grant amount, application deadlines, and required documents checklist.",
      badge: "Provider",
    },
    {
      step: 5,
      title: "Scholarship Publication",
      desc: "Scholarships are either moderated by system administrators or immediately published to the public scholarship catalog, allowing thousands of scholars to explore.",
      badge: "Discovery",
    },
    {
      step: 6,
      title: "Student Application & Document Upload",
      desc: "Students search opportunities with fine-tuned filters, check eligibility, attach verified credentials (transcripts, CVs, personal statements), and submit their application.",
      badge: "Student",
    },
    {
      step: 9,
      title: "Application Review & Verification",
      desc: "Scholarship providers and administrators inspect student transcripts, statement of purpose, and attached confidential recommendation letters in an interactive viewer.",
      badge: "Review",
    },
    {
      step: 10,
      title: "Candidate Evaluation & Selection",
      desc: "Providers evaluate candidates across multidimensional rubrics (academic merit, financial need, leadership) and mark final decisions: Approved, Rejected, or More Info Required.",
      badge: "Evaluation",
    },
    {
      step: 11,
      title: "Real-Time Notifications & Tracking",
      desc: "Students receive automated status alerts, feedback notes, and award confirmations directly in their notification inbox and application tracking timeline.",
      badge: "Award Notification",
    },
  ];

  const roleWalkthroughs = {
    student: {
      title: "Student Journey",
      subtitle: "Discover, apply, request letters, and track decisions without friction.",
      steps: [
        { num: "01", name: "Create Profile", text: "Fill in your university, degree level, GPA, graduation year, and skills." },
        { num: "02", name: "Build Portfolio", text: "Upload your transcripts, certificates, CV, and Fayda ID for admin verification." },
        { num: "03", name: "Review Recommendations", text: "View scholarship matches ranked against your academic profile." },
        { num: "04", name: "One-Click Apply", text: "Attach your statement of purpose and verified documents to target scholarships." },
        { num: "05", name: "Track Progress", text: "Monitor live status updates: Under Review, More Info Required, or Approved!" },
      ],
    },
    provider: {
      title: "Provider Journey",
      subtitle: "Administer scholarships, review candidates, and disburse awards with confidence.",
      steps: [
        { num: "01", name: "Register Organization", text: "Submit your university, NGO, or foundation registration documents for review." },
        { num: "02", name: "Publish Opportunities", text: "Set deadlines, award amounts, GPA requirements, and required documents checklist." },
        { num: "03", name: "Review Applications", text: "Inspect student transcripts, statements, and confidential letters in real-time." },
        { num: "04", name: "Score & Evaluate", text: "Apply scoring rubrics across academics, financial need, and leadership potential." },
        { num: "05", name: "Award & Report", text: "Approve selected scholars, notify applicants, and export demographic summaries." },
      ],
    },
    admin: {
      title: "System Administrator Journey",
      subtitle: "Platform governance, provider vetting, document verification, and audit logs.",
      steps: [
        { num: "01", name: "Verify Providers", text: "Inspect organization charters and approve legitimate scholarship organizations." },
        { num: "02", name: "Verify Documents", text: "Review student transcripts and IDs in the verification queue to ensure integrity." },
        { num: "03", name: "Moderate Programs", text: "Review scholarship publication requests and manage platform categories." },
        { num: "04", name: "Security & Auditing", text: "Monitor audit logs, manage user account states, and adjust system settings." },
        { num: "05", name: "Platform Analytics", text: "Generate comprehensive reports on scholarship volume and disbursement." },
      ],
    },
  };

  const activeWalkthrough = roleWalkthroughs[activeRoleTab];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <section className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f2744] text-white py-20 px-6 sm:px-10 lg:px-16 text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-400/30">
            End-to-End Architecture
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            How ScholarMatch Works
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            A step-by-step walkthrough of how our centralized platform coordinates students, providers, academic advisors, and administrators with 100% security and zero friction.
          </p>
        </div>
      </section>

      {/* Role Journey Tabs */}
      <section className="max-w-6xl mx-auto -mt-8 px-6 sm:px-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-2 sm:p-3 flex justify-center gap-2 flex-wrap">
          {[
            { id: "student", label: "For Students", icon: "🎓" },
            { id: "provider", label: "For Scholarship Providers", icon: "🏛️" },
            { id: "admin", label: "For System Admins", icon: "🛡️" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveRoleTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeRoleTab === tab.id
                  ? "bg-[#0f2744] text-white shadow-md"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Active Role Steps */}
      <section className="max-w-6xl mx-auto py-16 px-6 sm:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm space-y-8">
          <div className="max-w-xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Tailored Pathway</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{activeWalkthrough.title}</h2>
            <p className="text-sm text-slate-500">{activeWalkthrough.subtitle}</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {activeWalkthrough.steps.map((st, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 p-5 bg-slate-50/60 relative flex flex-col justify-between space-y-4 hover:border-blue-400 hover:bg-blue-50/20 transition">
                <div className="space-y-2">
                  <span className="text-xs font-extrabold text-blue-600 bg-blue-100/70 px-2.5 py-0.5 rounded-full inline-block">
                    {st.num}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm">{st.name}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{st.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap gap-4 items-center justify-between border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Ready to get started? Accounts take less than 60 seconds to configure.
            </p>
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-sm"
            >
              Get Started as {activeWalkthrough.title.replace(" Journey", "")}
            </Link>
          </div>
        </div>
      </section>

      {/* Complete 11-Step System Workflow Timeline */}
      <section className="max-w-5xl mx-auto py-12 px-6 sm:px-8 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Comprehensive Architecture</span>
          <h2 className="text-3xl font-extrabold text-slate-900">The 11-Step Collaborative Workflow</h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            From initial registration to the final award letter, discover how every touchpoint is automated and audited.
          </p>
        </div>

        <div className="space-y-6 relative before:absolute before:inset-0 before:left-7 sm:before:left-9 before:w-0.5 before:bg-slate-200">
          {workflowSteps.map((ws) => (
            <div key={ws.step} className="relative flex items-start gap-4 sm:gap-6 pl-2">
              <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0f2744] text-white font-extrabold text-sm sm:text-base shadow-md z-10">
                {ws.step}
              </div>
              <div className="flex-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-sm transition space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900 text-base">{ws.title}</h3>
                  <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200/60">
                    {ws.badge}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {ws.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-gradient-to-r from-[#0f2744] to-[#1e3a5f] text-white py-16 px-6 text-center space-y-6">
        <h2 className="text-3xl font-extrabold">Experience ScholarMatch in Action</h2>
        <p className="text-slate-300 text-sm max-w-lg mx-auto">
          Sign in using our one-click demo credentials for any role or register your free account.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/login"
            className="px-6 py-3 rounded-xl bg-teal-400 hover:bg-teal-500 text-slate-950 font-bold text-sm transition"
          >
            Launch Interactive Demo
          </Link>
          <Link
            to="/register"
            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition"
          >
            Register Account
          </Link>
        </div>
      </section>
    </div>
  );
}
