import { Link } from "react-router-dom";

export default function AboutUs() {
  const stats = [
    { label: "Scholarships Listed", value: "250+", note: "Global and regional programs" },
    { label: "Active Scholars", value: "15,000+", note: "Across 45+ universities" },
    { label: "Financial Aid Disbursed", value: "$4.5M+", note: "Funded across multiple cohorts" },
  ];

  const pillars = [
    {
      title: "Equal Discovery Access",
      desc: "Democratizing scholarship opportunities by removing information silos, ensuring high-potential students from all socioeconomic backgrounds find relevant funding.",
      icon: (
        <svg className="w-6 h-6 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
    },
    {
      title: "Confidential Academic Endorsements",
      desc: "A secure, confidential recommendation workflow that allows lecturers to write, sign, and submit honest letters without student tampering or external exposure.",
      icon: (
        <svg className="w-6 h-6 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      title: "Verified Document Portfolio",
      desc: "One-click digital document management. Students store transcripts, Fayda national IDs, resumes, and certificates with administrator pre-verification.",
      icon: (
        <svg className="w-6 h-6 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      title: "Merit & Need-Based Evaluation",
      desc: "Robust evaluation rubrics for providers to score applicants holistically across academic performance, financial need, and community leadership.",
      icon: (
        <svg className="w-6 h-6 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];

  const roles = [
    {
      role: "Students",
      description: "Search tailored scholarships, request recommendation letters, manage verified credentials, and track your application status in real-time.",
      badge: "Applicants",
      color: "border-sky-500 bg-sky-50/50",
    },
    {
      role: "Scholarship Providers",
      description: "Universities, foundations, and NGOs publish verified opportunities, evaluate candidates with structured rubrics, and disburse awards seamlessly.",
      badge: "Sponsors & Donors",
      color: "border-emerald-500 bg-emerald-50/50",
    },
    {
      role: "System Administrators",
      description: "Verify provider credentials, authenticate academic documents, maintain scholarship categories, monitor audits, and ensure platform safety.",
      badge: "Governance & Security",
      color: "border-amber-500 bg-amber-50/50",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f2744] text-white py-20 px-6 sm:px-10 lg:px-16">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-teal-300 border border-teal-300/20 backdrop-blur-md">
            ScholarMatch Ecosystem
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Bridging Talent with Opportunity Through Trusted Collaboration
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
            ScholarMatch is a modern, unified Scholarship Recommendation and Management System designed to connect ambitious students, generous scholarship providers, and institutional administrators in one secure digital hub.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link
              to="/scholarships"
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition shadow-lg shadow-blue-600/30"
            >
              Explore Scholarships
            </Link>
            <Link
              to="/how-it-works"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm transition"
            >
              How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-6xl mx-auto -mt-10 px-6 sm:px-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-200/80">
          {stats.map((s, idx) => (
            <div key={idx} className="text-center p-3 border-r last:border-r-0 border-slate-100">
              <span className="text-3xl sm:text-4xl font-extrabold text-[#0f2744] block tracking-tight">
                {s.value}
              </span>
              <span className="text-sm font-semibold text-slate-700 block mt-1">
                {s.label}
              </span>
              <span className="text-xs text-slate-400 block mt-0.5">
                {s.note}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Mission & Purpose */}
      <section className="max-w-6xl mx-auto py-20 px-6 sm:px-8 space-y-16">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Our Purpose
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
              Eliminating the Friction in Global Educational Financing
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              For decades, deserving students have struggled with opaque scholarship discovery, lost paper recommendation letters, and stressful repetitive document submissions. Simultaneously, providers have spent thousands of administrative hours sifting through unverified applications.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              ScholarMatch transforms this reality by providing an integrated pipeline: from automated eligibility matching and one-click recommendation requests to transparent document verification and multidimensional scoring rubrics.
            </p>
            <div className="pt-2">
              <div className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 text-xs font-bold">✓</span>
                <span className="text-sm font-medium text-slate-700">100% Confidential Recommendation Letters</span>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 text-xs font-bold">✓</span>
                <span className="text-sm font-medium text-slate-700">Official Document Verification & Fayda ID Integration</span>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 text-xs font-bold">✓</span>
                <span className="text-sm font-medium text-slate-700">Strict Role-Based Access Control and Audit Logging</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80"
                alt="Students collaborating"
                className="w-full h-80 object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-white p-5 rounded-2xl shadow-xl border border-slate-100 max-w-xs hidden sm:block">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                  ★
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Verified Transparency</p>
                  <p className="text-[11px] text-slate-500">All providers vetted by institutional administrators</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pillars */}
        <div>
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Platform Core</span>
            <h2 className="text-3xl font-extrabold text-slate-900">Built on Four Uncompromising Pillars</h2>
            <p className="text-slate-600 text-sm">Engineered with high standards of security, privacy, and user experience.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((p, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-4">
                <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center">
                  {p.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-base">{p.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Four User Roles Section */}
        <div>
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Collaborative Network</span>
            <h2 className="text-3xl font-extrabold text-slate-900">Four Roles, One Unified Mission</h2>
            <p className="text-slate-600 text-sm">Every stakeholder has dedicated dashboards and customized permissions.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {roles.map((r, i) => (
              <div key={i} className={`p-6 rounded-2xl border-2 ${r.color} shadow-sm space-y-3`}>
                <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-slate-700 shadow-xs">
                  {r.badge}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">{r.role}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{r.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0f2744] to-[#1e3a5f] text-white p-10 sm:p-14 text-center space-y-6 shadow-xl">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Begin Your Educational Journey?
          </h2>
          <p className="text-slate-300 max-w-xl mx-auto text-sm sm:text-base">
            Join thousands of scholars and academic advisors worldwide. Discover opportunities or register your institution today.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-sm transition shadow-md"
            >
              Create Free Account
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
