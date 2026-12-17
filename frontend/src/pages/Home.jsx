import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  FileCheck2,
  GraduationCap,
  Landmark,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  UploadCloud,
  Zap,
} from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const featuredFallback = [
  {
    id: "gondar",
    title: "University of Gondar Excellence Grant",
    provider: "University of Gondar",
    country: "Ethiopia",
    degreeLevel: "MASTER",
    fieldOfStudy: "Computer Science",
    fundingAmount: 15000,
    match: 94,
    image: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "mastercard",
    title: "Mastercard Foundation Scholars Program",
    provider: "Mastercard Foundation",
    country: "Africa",
    degreeLevel: "BACHELOR",
    fieldOfStudy: "All disciplines",
    fundingAmount: 35000,
    match: 92,
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "daad",
    title: "DAAD Postgraduate Scholarship",
    provider: "German Academic Exchange Service",
    country: "Germany",
    degreeLevel: "MASTER",
    fieldOfStudy: "Engineering",
    fundingAmount: 28000,
    match: 96,
    image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=900&q=85",
  },
];

function formatFunding(item) {
  if (!item.fundingAmount) return "Full funding";
  return `${item.currency || "USD"} ${Number(item.fundingAmount).toLocaleString()}`;
}

function Home() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [scholarships, setScholarships] = useState([]);
  const [search, setSearch] = useState("");
  const [field, setField] = useState("All Fields");
  const [degree, setDegree] = useState("All Degrees");
  const [country, setCountry] = useState("All Countries");

  useEffect(() => {
    api
      .get("/scholarships")
      .then((response) => setScholarships(response.data?.scholarships || []))
      .catch(() => setScholarships([]));
  }, []);

  const featured = useMemo(() => {
    if (!scholarships.length) return featuredFallback;
    return scholarships.slice(0, 3).map((item, index) => ({
      ...item,
      match: [94, 92, 96][index] || 90,
      image: featuredFallback[index].image,
      provider: item.organizer?.organizationName || item.provider || "Verified provider",
    }));
  }, [scholarships]);

  function handleSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (field !== "All Fields") params.set("fieldOfStudy", field);
    if (degree !== "All Degrees") params.set("degreeLevel", degree);
    if (country !== "All Countries") params.set("country", country);
    navigate(`/scholarships${params.toString() ? `?${params}` : ""}`);
  }

  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-900">
      <main>
        <section className="relative bg-gradient-to-r from-sky-100/90 via-cyan-50/60 to-white">
          <div className="absolute right-[6%] top-12 h-56 w-56 rounded-full bg-cyan-300/10 blur-3xl" />
          <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-18 lg:grid-cols-[1.08fr_0.92fr] lg:px-10 lg:py-20">
            <div className="relative z-10">
              <h1 className="max-w-[680px] text-[42px] font-extrabold leading-[1.07] tracking-[-0.045em] text-slate-900 sm:text-[58px] lg:text-[64px]">
                Unlock Global Scholarships,
                <span className="mt-1 block bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-600 bg-clip-text text-transparent">
                  Matched to Your Potential.
                </span>
              </h1>
              <p className="mt-6 max-w-[620px] text-base leading-7 text-slate-600 sm:text-lg">
                Stop scrolling through hundreds of irrelevant grants. Upload your CV and transcript once—our AI engine analyzes
                your GPA, major, and goals to connect you with verified, high-match opportunities worldwide.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/scholarships"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 px-6 text-sm font-bold text-white shadow-lg shadow-sky-200/70 transition hover:-translate-y-0.5 hover:from-sky-500 hover:to-blue-600"
                >
                  Explore Scholarships
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-sky-200 bg-white/90 px-6 text-sm font-bold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:text-sky-700"
                >
                  Register as a Provider
                </Link>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
              <div className="absolute -left-5 top-10 h-20 w-20 rounded-full bg-sky-200/40 blur-2xl" />
              <div className="animate-float relative rounded-[28px] border border-sky-100 bg-white/88 p-5 shadow-[0_24px_70px_-28px_rgba(14,165,233,0.42)] backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-sky-100 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Live match preview</p>
                    <p className="mt-1 text-sm font-bold text-slate-900">Your strongest opportunity</p>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                    <Target className="h-4.5 w-4.5" />
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-sky-100 bg-sky-50/55 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-sm font-bold text-white shadow-md">
                    AM
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">Academic profile</p>
                    <p className="mt-1 truncate text-xs font-medium text-slate-500">3.50 GPA • Computer Science • OCR Verified ✓</p>
                  </div>
                  <BadgeCheck className="ml-auto h-5 w-5 shrink-0 text-cyan-500" />
                </div>

                <div className="relative my-3 flex items-center justify-center">
                  <div className="h-8 border-l-2 border-dashed border-cyan-300" />
                  <span className="absolute flex h-7 w-7 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-sky-400 to-blue-500 text-[9px] font-bold text-white">
                    AI
                  </span>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-sky-100 p-4 shadow-sm">
                  <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-cyan-100/60 blur-2xl" />
                  <div className="relative flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                        <ShieldCheck className="h-3 w-3" /> VERIFIED
                      </span>
                      <h3 className="mt-3 text-base font-extrabold text-slate-900">DAAD Postgraduate Scholarship</h3>
                      <p className="mt-1 text-xs text-slate-500">German Academic Exchange Service • Germany</p>
                    </div>
                    <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-4 border-sky-100 bg-white shadow-sm">
                      <strong className="text-lg font-extrabold text-sky-600">96%</strong>
                      <span className="text-[9px] font-bold text-slate-400">MATCH</span>
                    </div>
                  </div>
                  <div className="relative mt-4 grid grid-cols-3 gap-2">
                    {["Full funding", "Master's", "Germany"].map((tag) => (
                      <span key={tag} className="rounded-lg bg-slate-50 px-2 py-2 text-center text-[10px] font-bold text-slate-600">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-[1180px] px-5 pb-10 sm:px-8 lg:px-10">
            <form onSubmit={handleSearch} className="grid gap-2 rounded-2xl border border-sky-100 bg-white p-2.5 shadow-[0_18px_45px_-18px_rgba(14,165,233,0.28)] md:grid-cols-[1.25fr_1fr_1fr_1fr_auto]">
              <label className="flex h-12 items-center gap-2 rounded-xl px-3 transition focus-within:bg-sky-50/60">
                <Search className="h-4.5 w-4.5 shrink-0 text-sky-500" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search scholarships"
                  className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
              </label>
              {[
                { value: field, set: setField, icon: BookOpen, options: ["All Fields", "Computer Science", "Engineering", "Health Sciences", "Business"] },
                { value: degree, set: setDegree, icon: GraduationCap, options: ["All Degrees", "Bachelor", "Master", "PhD", "Diploma"] },
                { value: country, set: setCountry, icon: MapPin, options: ["All Countries", "Germany", "Ethiopia", "United States", "United Kingdom"] },
              ].map(({ value, set, icon: Icon, options }) => (
                <label key={value} className="relative flex h-12 items-center rounded-xl border border-slate-100 bg-slate-50/70 px-3">
                  <Icon className="mr-2 h-4 w-4 shrink-0 text-slate-400" />
                  <select
                    value={value}
                    onChange={(event) => set(event.target.value)}
                    className="w-full appearance-none bg-transparent pr-5 text-sm font-semibold text-slate-600 outline-none"
                  >
                    {options.map((option) => <option key={option}>{option}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 h-3.5 w-3.5 text-slate-400" />
                </label>
              ))}
              <button type="submit" className="h-12 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 px-5 text-sm font-bold text-white shadow-md shadow-sky-200/60 transition hover:-translate-y-0.5 hover:from-sky-500 hover:to-blue-600">
                Search
              </button>
            </form>
          </div>
        </section>

        <section className="border-y border-sky-100 bg-white">
          <div className="mx-auto grid max-w-[1180px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-10">
            {[
              [ShieldCheck, "100%", "Verified Providers"],
              [FileCheck2, "OCR", "Document Verification"],
              [Sparkles, "AI-Ranked", "Smart Match Scoring"],
              [Zap, "1-Click", "Application Friction"],
            ].map(([Icon, metric, label], index) => (
              <div key={label} className={`flex items-center gap-3 py-6 ${index > 0 ? "lg:border-l lg:border-sky-100" : ""} ${index % 2 ? "border-l border-sky-100 pl-5 lg:pl-8" : "lg:pl-2"} ${index === 2 ? "lg:border-l" : ""}`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">{metric}</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="bg-slate-50/50 py-20 sm:py-24">
          <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-600">How it works</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-[42px]">From profile to offer, in three clear steps.</h2>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {[
                [UploadCloud, "01", "Build & Verify Your Profile", "Automated CV and OCR transcript validation turns your academic record into a verified profile."],
                [Target, "02", "Get AI-Ranked Matches", "Instant compatibility scores tailored to your GPA, major, goals, and destination preferences."],
                [BriefcaseBusiness, "03", "Apply in One Click", "Submit directly to admin-verified universities and foundations without application fatigue."],
              ].map(([Icon, number, title, copy], index) => (
                <div key={title} className="group relative rounded-3xl border border-sky-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-xl hover:shadow-sky-100/40">
                  {index < 2 && <div className="absolute -right-5 top-14 z-10 hidden h-px w-10 bg-sky-200 md:block" />}
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-cyan-50 text-sky-600">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-2xl font-black text-sky-100">{number}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-extrabold text-slate-900">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="featured" className="py-20 sm:py-24">
          <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-600">Featured opportunities</p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-[42px]">Scholarships worth your ambition.</h2>
              </div>
              <Link to="/scholarships" className="group inline-flex items-center gap-2 text-sm font-bold text-sky-600">
                View all scholarships <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((item) => (
                <article key={item.id} className="group overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-100/40">
                  <div className="relative h-44 overflow-hidden">
                    <img src={item.image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 to-transparent" />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1.5 text-xs font-extrabold text-sky-700 shadow-sm backdrop-blur">
                      <Sparkles className="h-3 w-3" /> {item.match}% Match
                    </span>
                    <span className="absolute bottom-4 left-4 rounded-lg bg-sky-600/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
                      {item.degreeLevel || "Graduate"}
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="truncate text-xs font-bold uppercase tracking-wider text-slate-400">{item.provider}</p>
                    <h3 className="mt-2 min-h-[48px] text-lg font-extrabold leading-6 text-slate-900">{item.title}</h3>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-700">{formatFunding(item)}</span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                        <MapPin className="h-3 w-3" /> {item.country || "International"}
                      </span>
                    </div>
                    <Link
                      to={typeof item.id === "number" ? `/scholarships/${item.id}` : "/scholarships"}
                      className="mt-5 flex items-center justify-between border-t border-sky-100 pt-4 text-sm font-bold text-slate-800 transition group-hover:text-sky-600"
                    >
                      View opportunity <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="for-universities" className="pb-20 sm:pb-24">
          <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
            <div className="grid overflow-hidden rounded-[32px] border border-sky-100 bg-gradient-to-r from-sky-50 via-cyan-50/70 to-white shadow-[0_18px_55px_-30px_rgba(14,165,233,0.35)] md:grid-cols-2">
              <div className="p-8 sm:p-10">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-sky-600 shadow-sm"><GraduationCap className="h-5 w-5" /></span>
                <h2 className="mt-5 text-2xl font-extrabold text-slate-900">For Students</h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">Build a verified profile and discover high-fit scholarships with less searching and more confidence.</p>
                <Link to={isAuthenticated ? "/student/dashboard" : "/register"} className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-sky-600">
                  Find my funding <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="border-t border-sky-100 bg-white/65 p-8 sm:p-10 md:border-l md:border-t-0">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600"><Landmark className="h-5 w-5" /></span>
                <h2 className="mt-5 text-2xl font-extrabold text-slate-900">For Universities & Organizations</h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">Publish verified opportunities and reach qualified students through transparent, AI-ranked discovery.</p>
                <Link to="/register" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-sky-600">
                  Post verified scholarships <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-sky-100 bg-slate-50/70">
        <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8 lg:px-10">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
            <div>
              <Link to="/" className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-md shadow-sky-200/60">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <span className="text-lg font-extrabold tracking-tight text-slate-900">ScholarMatch</span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-6 text-slate-500">Intelligent scholarship discovery for ambitious students and verified global providers.</p>
            </div>
            {[
              ["Discover", ["/scholarships", "All Scholarships"], ["/how-it-works", "How It Works"]],
              ["Company", ["/about", "About Us"], ["/contact", "Contact"]],
              ["Account", ["/login", "Log In"], ["/register", "Create Account"]],
            ].map(([heading, first, second]) => (
              <div key={heading}>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">{heading}</h3>
                <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500">
                  <Link to={first[0]} className="transition hover:text-sky-600">{first[1]}</Link>
                  <Link to={second[0]} className="transition hover:text-sky-600">{second[1]}</Link>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col gap-3 border-t border-sky-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 ScholarMatch. All rights reserved.</p>
            <p>hello@scholarmatch.com • +1 (555) 012-4400</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
