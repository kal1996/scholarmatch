import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// -------------------------------------------------------------
// Curated Scholarships Dataset (Rich metadata for interactive radar)
// -------------------------------------------------------------
const CURATED_SCHOLARSHIPS = [
  {
    id: 1,
    title: "Global STEM Excellence Fellowship 2026",
    provider: "International Science & Tech Foundation",
    category: "STEM & Tech",
    degreeLevel: "MASTER",
    fieldOfStudy: "Computer Science & AI",
    country: "Germany / Europe",
    fundingAmount: 28000,
    currency: "EUR",
    deadline: "2026-12-15",
    minimumGPA: 3.5,
    isFullyFunded: true,
    tags: ["Full Tuition", "Monthly Stipend", "Visa Support", "Fast-Track"],
    stipendMonthly: "€1,200 / mo",
    airfareIncluded: true,
    description:
      "Full coverage grant for exceptional graduate students pursuing artificial intelligence, data science, and software engineering in European universities.",
    perks: [
      "100% Tuition Waiver across top German research institutions",
      "€1,200 monthly living & accommodation stipend",
      "Round-trip airfare and EU Schengen student visa facilitation",
      "Direct placement with leading European tech research labs",
    ],
  },
  {
    id: 2,
    title: "African Youth Leadership & Innovation Grant",
    provider: "African Development Trust",
    category: "African & Regional",
    degreeLevel: "BACHELOR",
    fieldOfStudy: "Engineering & Applied Sciences",
    country: "Ethiopia & East Africa",
    fundingAmount: 15000,
    currency: "USD",
    deadline: "2026-11-30",
    minimumGPA: 3.2,
    isFullyFunded: true,
    tags: ["Tuition Waiver", "Fayda Priority", "Leadership Mentorship"],
    stipendMonthly: "$650 / mo",
    airfareIncluded: false,
    description:
      "Empowering the next generation of engineers, data leaders, and tech pioneers across Ethiopia and East Africa with academic grants and leadership mentorship.",
    perks: [
      "Full undergraduate tuition coverage at accredited universities",
      "Annual technology allowance ($1,200 laptop & books grant)",
      "Exclusive Fayda ID verified fast-track review (7-day turnaround)",
      "Bi-annual Pan-African leadership summit sponsorship",
    ],
  },
  {
    id: 3,
    title: "Future Health Leaders Medical Fellowship",
    provider: "Global Healthcare Initiative",
    category: "Medicine & Health",
    degreeLevel: "PHD",
    fieldOfStudy: "Medicine & Public Health",
    country: "United Kingdom",
    fundingAmount: 42000,
    currency: "GBP",
    deadline: "2027-01-20",
    minimumGPA: 3.6,
    isFullyFunded: true,
    tags: ["Full Fellowship", "Lab Grant", "Travel Allowance"],
    stipendMonthly: "£1,650 / mo",
    airfareIncluded: true,
    description:
      "Comprehensive research grant covering full tuition, lab funding, and living stipends for postgraduates pursuing epidemiology and biomedical sciences.",
    perks: [
      "Full coverage of UK university international PhD tuition fees",
      "Generous £1,650 monthly stipend index-linked to living costs",
      "Dedicated £6,000 annual laboratory & conference travel grant",
      "NHS clinical collaboration and mentorship network",
    ],
  },
  {
    id: 4,
    title: "Women in Computing & Technology Award",
    provider: "EmpowerTech Global Foundation",
    category: "STEM & Tech",
    degreeLevel: "BACHELOR",
    fieldOfStudy: "Information Technology",
    country: "Global / Remote",
    fundingAmount: 12000,
    currency: "USD",
    deadline: "2026-12-01",
    minimumGPA: 3.0,
    isFullyFunded: false,
    tags: ["Partial Aid", "Laptop Grant", "Industry Internship"],
    stipendMonthly: "$400 / mo",
    airfareIncluded: false,
    description:
      "Dedicated scholarship designed to bridge the gender gap in technology, providing financial assistance and direct career placement with top tech firms.",
    perks: [
      "Direct tuition contribution towards degree completion",
      "High-spec developer workstation and hardware grant",
      "Guaranteed paid summer internship with Silicon Valley partners",
      "One-on-one mentorship with senior women in engineering",
    ],
  },
  {
    id: 5,
    title: "Sub-Saharan Postgraduate Research Grant",
    provider: "Pan-African Academic Council",
    category: "African & Regional",
    degreeLevel: "MASTER",
    fieldOfStudy: "Agricultural Science & Ecology",
    country: "Kenya / Regional",
    fundingAmount: 18500,
    currency: "USD",
    deadline: "2026-11-15",
    minimumGPA: 3.3,
    isFullyFunded: true,
    tags: ["Fieldwork Funding", "Stipend", "Publications"],
    stipendMonthly: "$750 / mo",
    airfareIncluded: true,
    description:
      "Focused on sustainable agricultural transformation, climate adaptation, and ecological innovations across Eastern and Horn of Africa.",
    perks: [
      "Comprehensive research grant covering regional university fees",
      "Direct funding for agricultural field trials and lab testing",
      "Publication fee coverage in open-access scientific journals",
      "Regional travel allowances across Eastern African partner hubs",
    ],
  },
  {
    id: 6,
    title: "International Business & Sustainable Finance Scholarship",
    provider: "Global Commerce Academy",
    category: "Leadership & Arts",
    degreeLevel: "MASTER",
    fieldOfStudy: "Economics & Finance",
    country: "Canada",
    fundingAmount: 22000,
    currency: "CAD",
    deadline: "2027-02-28",
    minimumGPA: 3.4,
    isFullyFunded: false,
    tags: ["Partial Tuition", "Co-op Work Placement", "Networking"],
    stipendMonthly: "$500 / mo",
    airfareIncluded: false,
    description:
      "Merit-based financial aid for innovative economics, social enterprise, and international trade scholars aiming to drive sustainable global economies.",
    perks: [
      "Significant reduction of Canadian graduate tuition fees",
      "Integrated paid 4-month co-op placement in Toronto/Vancouver",
      "Membership in the Global Sustainable Finance Institute",
      "Alumni networking and venture incubation mentorship",
    ],
  },
];

// Live ticker items
const LIVE_TICKER_ITEMS = [
  { icon: "🎉", text: "Selamawit B. from Addis Ababa won €28,000 STEM Fellowship at TU Munich", time: "3m ago" },
  { icon: "⚡", text: "African Youth Leadership Grant deadline in 14 days — 42 spots remaining", time: "12m ago" },
  { icon: "🇪🇹", text: "12,480+ Ethiopian scholars verified via Fayda National ID (MOSIP NIDP)", time: "Live" },
  { icon: "🩺", text: "Future Health Leaders UK Fellowship opened for PhD candidates", time: "1h ago" },
  { icon: "🌟", text: "Dawit A. received $15,000 undergraduate engineering funding package", time: "2h ago" },
];

// Sample students for Fayda verification sandbox
const FAYDA_PRESETS = [
  {
    label: "Selamawit Bekele (TU Munich Scholar)",
    fin: "8492-3019-4820",
    name: "Selamawit Bekele Tessema",
    dob: "2002-04-14",
    major: "Computer Science & AI",
    gpa: 3.85,
    region: "Addis Ababa, Ethiopia",
  },
  {
    label: "Dawit Alemayehu (AAU Engineering)",
    fin: "5183-9204-7163",
    name: "Dawit Alemayehu Haile",
    dob: "2003-08-22",
    major: "Electrical & Computer Eng",
    gpa: 3.75,
    region: "Oromia / Addis Ababa",
  },
  {
    label: "Bethlehem Tadesse (Oxford Fellow)",
    fin: "3920-4819-2051",
    name: "Bethlehem Tadesse Wolde",
    dob: "1999-11-03",
    major: "Molecular Medicine",
    gpa: 3.92,
    region: "Amhara, Ethiopia",
  },
];

// Success stories
const SUCCESS_STORIES = [
  {
    name: "Selamawit Bekele",
    role: "Master of Science in Data Engineering",
    institution: "TU Munich, Germany",
    scholarship: "Global STEM Excellence Fellowship",
    amount: "€28,000 Awarded",
    avatar: "SB",
    verifiedFayda: true,
    field: "STEM",
    quote:
      "ScholarMatch matched my GPA and CS background within seconds. Verifying my profile with Fayda ID gave my application immediate verified trust with the German sponsor!",
    advice: "Tip: Keep your GPA consistent and use the Fayda ID verification — sponsors reviewed my file in 48 hours!",
  },
  {
    name: "Dawit Alemayehu",
    role: "BSc in Electrical & Computer Engineering",
    institution: "Addis Ababa University",
    scholarship: "African Youth Leadership Grant",
    amount: "$15,000 Awarded",
    avatar: "DA",
    verifiedFayda: true,
    field: "Engineering",
    quote:
      "I used the interactive eligibility calculator to see which grants fit my 3.75 GPA. The application took less than 10 minutes and covered my full degree costs.",
    advice: "Tip: Highlight your local community projects in the cover letter; it paired perfectly with the scholarship mission.",
  },
  {
    name: "Bethlehem Tadesse",
    role: "PhD in Molecular Medicine",
    institution: "University of Oxford, UK",
    scholarship: "Future Health Leaders Fellowship",
    amount: "£42,000 Awarded",
    avatar: "BT",
    verifiedFayda: true,
    field: "Medicine",
    quote:
      "The precision matching saved me months of searching through random websites. ScholarMatch linked me directly to the exact research fellowship looking for candidates like me.",
    advice: "Tip: Reach out to your prospective faculty advisor early and attach your verified ScholarMatch candidate link.",
  },
];

// 5-stage student journey
const JOURNEY_STEPS = [
  {
    step: 1,
    title: "National Digital ID Sync",
    badge: "5 Minutes",
    summary: "Connect your 12-digit Fayda FIN. Biometric MOSIP deduplication proves single identity.",
    highlight: "Sponsors see verified legal status instantly without notarized papers.",
    simData: {
      action: "MOSIP Cryptographic Signature Verified",
      benefit: "+25% Sponsor Acceptance Priority",
      risk: "0% Identity Fraud / Duplication",
    },
  },
  {
    step: 2,
    title: "Intelligent Candidate Matching",
    badge: "Instant Algorithm",
    summary: "Our weighted matching engine compares your GPA, degree level, and major against active sponsor criteria.",
    highlight: "Filter out ineligible programs immediately. See exact percentage match odds.",
    simData: {
      action: "Real-time Multi-factor Scoring",
      benefit: "Saves 40+ Hours of Manual Search",
      risk: "0 Irrelevant Applications",
    },
  },
  {
    step: 3,
    title: "1-Click Direct Application",
    badge: "Zero Friction",
    summary: "Attach your academic credentials, statement of purpose, and verified transcript in one click.",
    highlight: "Apply to multiple vetted foundation grants without repeating basic forms.",
    simData: {
      action: "One-Dossier Portfolio Submission",
      benefit: "Instant Delivery to Sponsor Desk",
      risk: "100% Tracking Transparency",
    },
  },
  {
    step: 4,
    title: "Provider Review Desk",
    badge: "Live Status Tracker",
    summary: "University selection committees evaluate candidate pools with real-time status updates.",
    highlight: "Track your review: Pending → Under Review → Interview → Accepted.",
    simData: {
      action: "Live Dashboard Updates",
      benefit: "Notification on Review Changes",
      risk: "No Lost Applications",
    },
  },
  {
    step: 5,
    title: "Award Disbursement & Visa Aid",
    badge: "Full Transition",
    summary: "Direct tuition disbursement to the university registrar, plus visa facilitation letters.",
    highlight: "Receive travel stipends and join the ScholarMatch global alumni network.",
    simData: {
      action: "Direct Sponsor-to-University Transfer",
      benefit: "Official Visa Endorsement Package",
      risk: "Guaranteed Fund Security",
    },
  },
];

// FAQs
const FAQ_LIST = [
  {
    category: "Fayda ID",
    question: "How does Fayda ID verify student credentials?",
    answer:
      "Fayda is Ethiopia's official National Digital ID Program (NIDP), powered by MOSIP. When you verify your 12-digit FIN, cryptographic signature validation confirms your identity, eliminating fake profiles and giving sponsors trusted candidate data.",
  },
  {
    category: "General",
    question: "Is ScholarMatch completely free for students?",
    answer:
      "Yes, 100% free! Students can browse, calculate eligibility, match scholarships, and submit applications without any fees or hidden charges.",
  },
  {
    category: "Eligibility",
    question: "Can I apply if my GPA is below 3.0?",
    answer:
      "Yes! While some competitive STEM grants require 3.4+, numerous regional, community leadership, and need-based grants welcome candidates with GPAs starting from 2.5 or evaluate based on portfolio and leadership.",
  },
  {
    category: "Providers",
    question: "How do university sponsors evaluate applicants?",
    answer:
      "Sponsors review portfolios through their dedicated Provider Review Desk. They filter by verified Fayda status, GPA thresholds, and candidate statements, drastically speeding up award decisions.",
  },
  {
    category: "Fayda ID",
    question: "What if I don't have a Fayda ID yet?",
    answer:
      "You can still search, calculate eligibility, and save scholarships. However, obtaining your Fayda ID from any NIDP enrollment center in Ethiopia unlocks the +25% Sponsor Priority Score and fast-track processing.",
  },
];

function Home() {
  const { isAuthenticated, isStudent, isOrganizer } = useAuth();
  const navigate = useNavigate();

  // -------------------------------------------------------------
  // 1. Live Ticker State
  // -------------------------------------------------------------
  const [tickerIndex, setTickerIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % LIVE_TICKER_ITEMS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // -------------------------------------------------------------
  // 2. Hero Mode: 'WIZARD' (30-Sec Matchmaker) vs 'SEARCH' (Fast Filter)
  // -------------------------------------------------------------
  const [heroMode, setHeroMode] = useState("WIZARD"); // 'WIZARD' | 'SEARCH'

  // Wizard state (3 steps)
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardDegree, setWizardDegree] = useState("MASTER");
  const [wizardFocus, setWizardFocus] = useState("STEM");
  const [wizardGpa, setWizardGpa] = useState(3.6);
  const [wizardFullRideOnly, setWizardFullRideOnly] = useState(true);

  // Fast Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchDegree, setSearchDegree] = useState("ALL");
  const [searchGpa, setSearchGpa] = useState(3.3);

  // -------------------------------------------------------------
  // 3. Featured Explorer State (Categories, Sorting, View Modes)
  // -------------------------------------------------------------
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [sortBy, setSortBy] = useState("MATCH"); // 'MATCH' | 'FUNDING_HIGH' | 'GPA_LOW' | 'DEADLINE'
  const [viewMode, setViewMode] = useState("GRID"); // 'GRID' | 'COMPARE'

  // Saved / Bookmarked scholarships
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const stored = localStorage.getItem("scholarmatch_saved_ids");
      return stored ? JSON.parse(stored) : [1, 2];
    } catch {
      return [1, 2];
    }
  });

  // Selected for comparison (ids)
  const [compareIds, setCompareIds] = useState([1, 2]);

  // Modal Preview State
  const [previewScholarship, setPreviewScholarship] = useState(null);
  const dialogRef = useRef(null);

  // -------------------------------------------------------------
  // 4. Interactive Fayda ID Sandbox State
  // -------------------------------------------------------------
  const [faydaInput, setFaydaInput] = useState(FAYDA_PRESETS[0].fin);
  const [faydaStudentName, setFaydaStudentName] = useState(FAYDA_PRESETS[0].name);
  const [faydaStudentMajor, setFaydaStudentMajor] = useState(FAYDA_PRESETS[0].major);
  const [faydaStudentGpa, setFaydaStudentGpa] = useState(FAYDA_PRESETS[0].gpa);
  const [faydaState, setFaydaState] = useState("VERIFIED"); // 'IDLE' | 'SCANNING' | 'VERIFIED' | 'ERROR'
  const [faydaTab, setFaydaTab] = useState("CARD"); // 'CARD' | 'TECH_PROOF'

  // -------------------------------------------------------------
  // 5. Interactive Financial Aid / ROI Calculator State
  // -------------------------------------------------------------
  const [calcCountry, setCalcCountry] = useState("EUROPE"); // 'EUROPE' | 'UK' | 'USA' | 'ETHIOPIA'
  const [calcDegree, setCalcDegree] = useState("MASTER");
  const [calcGpa, setCalcGpa] = useState(3.7);
  const [calcIncludeHousing, setCalcIncludeHousing] = useState(true);

  // -------------------------------------------------------------
  // 6. Interactive Journey Stage
  // -------------------------------------------------------------
  const [activeJourneyStep, setActiveJourneyStep] = useState(1);

  // -------------------------------------------------------------
  // 7. Interactive Story Filter
  // -------------------------------------------------------------
  const [storyFilter, setStoryFilter] = useState("ALL");
  const [expandedStoryAdvice, setExpandedStoryAdvice] = useState(null);

  // -------------------------------------------------------------
  // 8. Provider Budget Simulator
  // -------------------------------------------------------------
  const [providerBudget, setProviderBudget] = useState(25000);

  // -------------------------------------------------------------
  // 9. FAQ Search & Category Filter
  // -------------------------------------------------------------
  const [faqSearch, setFaqSearch] = useState("");
  const [faqCategory, setFaqCategory] = useState("ALL");

  // =============================================================
  // Handlers & Helpers
  // =============================================================

  const toggleSave = (id, event) => {
    event?.stopPropagation();
    event?.preventDefault();
    setSavedIds((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem("scholarmatch_saved_ids", JSON.stringify(updated));
      } catch (e) {
        console.error("Storage error:", e);
      }
      return updated;
    });
  };

  const toggleCompare = (id, event) => {
    event?.stopPropagation();
    event?.preventDefault();
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const openPreview = (scholarship) => {
    setPreviewScholarship(scholarship);
    if (dialogRef.current) {
      dialogRef.current.showModal();
    }
  };

  const closePreview = () => {
    if (dialogRef.current) {
      dialogRef.current.close();
    }
    setPreviewScholarship(null);
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (searchDegree !== "ALL") params.set("degree", searchDegree);
    if (searchGpa) params.set("gpa", searchGpa.toString());
    navigate(`/scholarships?${params.toString()}`);
  };

  const triggerFaydaVerification = (overrideFin) => {
    const raw = (overrideFin || faydaInput).replace(/\D/g, "");
    if (raw.length !== 12) {
      setFaydaState("ERROR");
      return;
    }

    setFaydaState("SCANNING");
    setTimeout(() => {
      setFaydaState("VERIFIED");
    }, 1200);
  };

  const loadFaydaPreset = (preset) => {
    setFaydaInput(preset.fin);
    setFaydaStudentName(preset.name);
    setFaydaStudentMajor(preset.major);
    setFaydaStudentGpa(preset.gpa);
    triggerFaydaVerification(preset.fin);
  };

  const currentGpaForScoring = heroMode === "WIZARD" ? wizardGpa : searchGpa;
  const currentDegreeForScoring = heroMode === "WIZARD" ? wizardDegree : searchDegree;

  const scoredScholarships = useMemo(() => {
    return CURATED_SCHOLARSHIPS.map((item) => {
      let score = 70;
      if (currentDegreeForScoring === "ALL" || item.degreeLevel === currentDegreeForScoring) score += 15;
      if (currentGpaForScoring >= item.minimumGPA) {
        score += 15;
        const surplus = currentGpaForScoring - item.minimumGPA;
        if (surplus >= 0.3) score += 5;
      } else {
        score -= 20;
      }
      if (heroMode === "WIZARD") {
        if (wizardFocus === "STEM" && item.category === "STEM & Tech") score += 10;
        if (wizardFocus === "MEDICINE" && item.category === "Medicine & Health") score += 10;
        if (wizardFocus === "REGIONAL" && item.category === "African & Regional") score += 10;
        if (wizardFullRideOnly && item.isFullyFunded) score += 5;
      }
      return {
        ...item,
        matchScore: Math.min(99, Math.max(45, score)),
      };
    });
  }, [currentGpaForScoring, currentDegreeForScoring, heroMode, wizardFocus, wizardFullRideOnly]);

  const filteredScholarships = useMemo(() => {
    let result = scoredScholarships.filter((item) => {
      if (activeCategory === "FULLY_FUNDED") return item.isFullyFunded;
      if (activeCategory === "STEM") return item.category === "STEM & Tech";
      if (activeCategory === "HEALTH") return item.category === "Medicine & Health";
      if (activeCategory === "REGIONAL") return item.category === "African & Regional";
      if (activeCategory === "SAVED") return savedIds.includes(item.id);
      return true;
    });

    if (sortBy === "MATCH") {
      result.sort((a, b) => b.matchScore - a.matchScore);
    } else if (sortBy === "FUNDING_HIGH") {
      result.sort((a, b) => b.fundingAmount - a.fundingAmount);
    } else if (sortBy === "GPA_LOW") {
      result.sort((a, b) => a.minimumGPA - b.minimumGPA);
    } else if (sortBy === "DEADLINE") {
      result.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    }

    return result;
  }, [scoredScholarships, activeCategory, sortBy, savedIds]);

  const comparisonScholarships = useMemo(() => {
    const list = CURATED_SCHOLARSHIPS.filter((s) => compareIds.includes(s.id));
    return list.length > 0 ? list : CURATED_SCHOLARSHIPS.slice(0, 2);
  }, [compareIds]);

  const calculatedFinances = useMemo(() => {
    let baseTuition = 18000;
    let baseStipend = 9000;
    let baseTravel = 2500;

    if (calcCountry === "EUROPE") {
      baseTuition = 22000;
      baseStipend = 12000;
      baseTravel = 2800;
    } else if (calcCountry === "UK") {
      baseTuition = 28000;
      baseStipend = 14500;
      baseTravel = 3200;
    } else if (calcCountry === "USA") {
      baseTuition = 36000;
      baseStipend = 16000;
      baseTravel = 3500;
    } else if (calcCountry === "ETHIOPIA") {
      baseTuition = 8000;
      baseStipend = 5500;
      baseTravel = 1200;
    }

    const degreeMultiplier = calcDegree === "PHD" ? 1.4 : calcDegree === "MASTER" ? 1.2 : 1.0;
    const gpaBonus = calcGpa >= 3.8 ? 1.2 : calcGpa >= 3.4 ? 1.05 : 0.9;

    const totalGrant = Math.round(
      (baseTuition + (calcIncludeHousing ? baseStipend : 0) + baseTravel) * degreeMultiplier * gpaBonus
    );

    const tuitionValue = Math.round(baseTuition * degreeMultiplier);
    const stipendValue = calcIncludeHousing ? Math.round(baseStipend * degreeMultiplier) : 0;
    const travelValue = Math.round(baseTravel * degreeMultiplier);

    const matchConfidence = calcGpa >= 3.7 ? "96% High Acceptance" : calcGpa >= 3.2 ? "82% Strong Fit" : "68% Competitive";

    return { totalGrant, tuitionValue, stipendValue, travelValue, matchConfidence };
  }, [calcCountry, calcDegree, calcGpa, calcIncludeHousing]);

  const filteredFaqs = useMemo(() => {
    return FAQ_LIST.filter((faq) => {
      const matchesCat = faqCategory === "ALL" || faq.category === faqCategory;
      const matchesQuery =
        !faqSearch.trim() ||
        faq.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
        faq.answer.toLowerCase().includes(faqSearch.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [faqSearch, faqCategory]);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 selection:bg-brand-500 selection:text-white">
      {/* ------------------------------------------------------------- */}
      {/* 0. LIVE ACTIVITY RADAR TICKER */}
      {/* ------------------------------------------------------------- */}
      <aside aria-label="Live updates" className="border-b border-slate-800 bg-slate-900 py-2.5 px-4 text-xs text-slate-200">
        <div className="container-page flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="font-bold uppercase tracking-wider text-emerald-400 text-[10px] shrink-0">
              Live Radar:
            </span>
            <div className="truncate text-slate-300 flex items-center gap-2">
              <span>{LIVE_TICKER_ITEMS[tickerIndex].icon}</span>
              <span className="truncate">{LIVE_TICKER_ITEMS[tickerIndex].text}</span>
              <span className="text-[10px] text-slate-400 bg-white/10 px-2 py-0.5 rounded-full shrink-0">
                {LIVE_TICKER_ITEMS[tickerIndex].time}
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 shrink-0 text-[11px] text-slate-400">
            <span className="text-amber-300 font-semibold">1,420+ Active Opportunities</span>
            <span>•</span>
            <button
              type="button"
              onClick={() => setTickerIndex((prev) => (prev + 1) % LIVE_TICKER_ITEMS.length)}
              className="hover:text-white transition cursor-pointer"
              title="Next update"
            >
              Next →
            </button>
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------------------- */}
      {/* 1. HERO COMMAND CENTER: DUAL-MODE DISCOVERY */}
      {/* ------------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-indigo-950 px-4 pt-14 pb-20 text-white sm:px-6 lg:px-8">
        {/* Ambient lighting glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]"
        />
        <div
          aria-hidden="true"
          className="animate-float pointer-events-none absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-brand-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-float pointer-events-none absolute -bottom-32 -right-32 h-[500px] w-[500px] rounded-full bg-amber-400/15 blur-3xl"
          style={{ animationDelay: "3s" }}
        />

        <div className="container-page relative z-10 mx-auto max-w-5xl text-center">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-brand-100 backdrop-blur-md">
            <span className="rounded-full bg-emerald-400 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
              NEW
            </span>
            <span>Intelligent National ID Credential Matching</span>
            <span className="text-amber-300">⚡</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl leading-tight">
            Unlocking Scholarships That{" "}
            <span className="bg-gradient-to-r from-amber-300 via-white to-brand-200 bg-clip-text text-transparent">
              Actually Fit You
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-brand-100/90">
            No more generic searches or paperwork friction. Match your exact GPA, major, and verified Fayda ID
            with over $14.2M in vetted global and African academic funds.
          </p>

          {/* Dual-Mode Selector Tabs */}
          <div className="mt-8 flex justify-center">
            <div className="inline-flex rounded-2xl bg-white/15 p-1.5 backdrop-blur-md border border-white/20">
              <button
                type="button"
                onClick={() => setHeroMode("WIZARD")}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                  heroMode === "WIZARD"
                    ? "bg-amber-400 text-slate-950 shadow-soft"
                    : "text-brand-100 hover:text-white hover:bg-white/10"
                }`}
              >
                <span>⚡ 30-Second Matchmaker</span>
                <span className="hidden sm:inline rounded-full bg-slate-950/20 text-slate-950 px-2 py-0.5 text-[10px] font-extrabold">
                  Recommended
                </span>
              </button>

              <button
                type="button"
                onClick={() => setHeroMode("SEARCH")}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                  heroMode === "SEARCH"
                    ? "bg-amber-400 text-slate-950 shadow-soft"
                    : "text-brand-100 hover:text-white hover:bg-white/10"
                }`}
              >
                <span>🔍 Fast Filter & Query</span>
              </button>
            </div>
          </div>

          {/* --------------------------------------------------------- */}
          {/* INTERACTIVE MODE 1: 30-SECOND MATCHMAKER WIZARD */}
          {/* --------------------------------------------------------- */}
          {heroMode === "WIZARD" && (
            <div className="animate-fade-in mt-8 rounded-3xl border border-white/20 bg-white/10 p-6 sm:p-8 backdrop-blur-2xl shadow-lift text-left">
              {/* Wizard Steps Tracker */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Step {wizardStep} of 3
                  </span>
                  <h2 className="text-lg font-bold text-white mt-0.5">
                    {wizardStep === 1 && "What degree level are you aiming for?"}
                    {wizardStep === 2 && "What is your primary academic discipline?"}
                    {wizardStep === 3 && "Tell us your current GPA and preferences"}
                  </h2>
                </div>

                <div className="flex items-center gap-1.5">
                  {[1, 2, 3].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setWizardStep(step)}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        wizardStep === step
                          ? "w-8 bg-amber-400"
                          : wizardStep > step
                            ? "w-4 bg-emerald-400"
                            : "w-2.5 bg-white/20"
                      }`}
                      aria-label={`Go to step ${step}`}
                    />
                  ))}
                </div>
              </div>

              {/* Step 1: Degree Level */}
              {wizardStep === 1 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: "BACHELOR", label: "Bachelor's Degree", icon: "🎓", sub: "Undergraduate (3-5 yrs)" },
                    { id: "MASTER", label: "Master's Degree", icon: "📚", sub: "Graduate / Specialist (1-2 yrs)" },
                    { id: "PHD", label: "Doctorate / PhD", icon: "🔬", sub: "Research & Fellowship" },
                    { id: "DIPLOMA", label: "Diploma / Certificate", icon: "📜", sub: "Technical & Vocational" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setWizardDegree(item.id);
                        setWizardStep(2);
                      }}
                      className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                        wizardDegree === item.id
                          ? "border-amber-400 bg-amber-400/20 text-white shadow-soft"
                          : "border-white/15 bg-white/5 text-brand-100 hover:bg-white/10 hover:border-white/25"
                      }`}
                    >
                      <span className="text-2xl mb-2">{item.icon}</span>
                      <div>
                        <p className="font-bold text-sm text-white">{item.label}</p>
                        <p className="text-[11px] text-brand-200 mt-0.5">{item.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Step 2: Discipline */}
              {wizardStep === 2 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { id: "STEM", label: "STEM, AI & Computing", icon: "💻", sub: "Software, Data, Engineering" },
                    { id: "MEDICINE", label: "Medicine & Health", icon: "🩺", sub: "Biomedical, Nursing, Public Health" },
                    { id: "REGIONAL", label: "Agriculture & Climate", icon: "🌱", sub: "Ecology, Food Security, Agronomy" },
                    { id: "BUSINESS", label: "Business & Economics", icon: "📊", sub: "Finance, Management, Trade" },
                    { id: "SOCIAL", label: "Leadership & Policy", icon: "⚖️", sub: "Public Affairs, Social Justice" },
                    { id: "ARTS", label: "Arts & Humanities", icon: "🎨", sub: "Literature, Culture, Media" },
                  ].map((field) => (
                    <button
                      key={field.id}
                      type="button"
                      onClick={() => {
                        setWizardFocus(field.id);
                        setWizardStep(3);
                      }}
                      className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                        wizardFocus === field.id
                          ? "border-amber-400 bg-amber-400/20 text-white shadow-soft"
                          : "border-white/15 bg-white/5 text-brand-100 hover:bg-white/10 hover:border-white/25"
                      }`}
                    >
                      <span className="text-2xl mb-2">{field.icon}</span>
                      <div>
                        <p className="font-bold text-sm text-white">{field.label}</p>
                        <p className="text-[11px] text-brand-200 mt-0.5">{field.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Step 3: GPA & Financial Preferences */}
              {wizardStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="wizard-gpa-slider" className="text-xs font-bold uppercase tracking-wider text-brand-200">
                        Current Cumulative GPA:
                      </label>
                      <span className="text-lg font-extrabold text-amber-300">
                        {wizardGpa.toFixed(2)} / 4.0
                      </span>
                    </div>

                    <input
                      id="wizard-gpa-slider"
                      type="range"
                      min="2.0"
                      max="4.0"
                      step="0.05"
                      value={wizardGpa}
                      onChange={(e) => setWizardGpa(parseFloat(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer"
                    />

                    <div className="flex justify-between text-[11px] text-brand-200 mt-1">
                      <span>2.0 (Passing)</span>
                      <span>3.0 (Strong Average)</span>
                      <span>3.5 (Honors Tier)</span>
                      <span>4.0 (Full Fellowship Tier)</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <label className="flex items-center gap-3 p-3.5 rounded-2xl border border-white/15 bg-white/5 cursor-pointer hover:bg-white/10 transition">
                      <input
                        type="checkbox"
                        checked={wizardFullRideOnly}
                        onChange={(e) => setWizardFullRideOnly(e.target.checked)}
                        className="h-4 w-4 rounded accent-amber-400 cursor-pointer"
                      />
                      <div>
                        <p className="text-xs font-bold text-white">Full-Ride Scholarships Only</p>
                        <p className="text-[11px] text-brand-200">100% tuition waiver + living stipend</p>
                      </div>
                    </label>

                    <div className="p-3.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 flex items-center gap-3">
                      <span className="text-xl">🇪🇹</span>
                      <div>
                        <p className="text-xs font-bold text-emerald-300">Fayda ID Priority Active</p>
                        <p className="text-[11px] text-emerald-100">+25% Match boost applied automatically</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Wizard Bottom Controls & Instant DNA Preview */}
              <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {wizardStep > 1 && (
                    <button
                      type="button"
                      onClick={() => setWizardStep((prev) => prev - 1)}
                      className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer"
                    >
                      ← Back
                    </button>
                  )}
                  {wizardStep < 3 && (
                    <button
                      type="button"
                      onClick={() => setWizardStep((prev) => prev + 1)}
                      className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition cursor-pointer"
                    >
                      Continue →
                    </button>
                  )}
                </div>

                {/* Live Match DNA Result Badge */}
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right">
                    <p className="text-[10px] text-brand-200 uppercase tracking-wider">Calculated Match Odds</p>
                    <p className="text-lg font-extrabold text-emerald-300">
                      {scoredScholarships[0]?.matchScore || 94}% Precision Fit
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const params = new URLSearchParams();
                      params.set("degree", wizardDegree);
                      params.set("gpa", wizardGpa.toString());
                      navigate(`/scholarships?${params.toString()}`);
                    }}
                    className="rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 px-5 py-3 text-xs font-extrabold text-slate-950 hover:from-emerald-300 hover:to-teal-300 transition shadow-lift cursor-pointer flex items-center gap-1.5"
                  >
                    <span>View Matched Programs</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* --------------------------------------------------------- */}
          {/* INTERACTIVE MODE 2: FAST QUERY & FILTER SEARCH */}
          {/* --------------------------------------------------------- */}
          {heroMode === "SEARCH" && (
            <div className="animate-fade-in mt-8 rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-2xl shadow-lift text-left">
              <form onSubmit={handleQuickSearch} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5">
                    <label htmlFor="search-keyword" className="block text-xs font-bold uppercase tracking-wider text-brand-200 mb-1.5">
                      Keyword or Major
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <svg className="w-5 h-5 text-brand-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </span>
                      <input
                        type="search"
                        id="search-keyword"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="e.g. Computer Science, Public Health, Robotics..."
                        className="w-full rounded-2xl border border-white/20 bg-white/90 py-3 pr-4 pl-11 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-4">
                    <label htmlFor="search-degree-level" className="block text-xs font-bold uppercase tracking-wider text-brand-200 mb-1.5">
                      Degree Level
                    </label>
                    <select
                      id="search-degree-level"
                      value={searchDegree}
                      onChange={(e) => setSearchDegree(e.target.value)}
                      className="w-full rounded-2xl border border-white/20 bg-white/90 py-3 px-3.5 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                    >
                      <option value="ALL">All Degree Levels</option>
                      <option value="BACHELOR">Bachelor's Degree</option>
                      <option value="MASTER">Master's Degree</option>
                      <option value="PHD">PhD / Doctorate</option>
                      <option value="DIPLOMA">Diploma / Certificate</option>
                    </select>
                  </div>

                  <div className="md:col-span-3 flex items-end">
                    <button
                      type="submit"
                      className="w-full rounded-2xl bg-amber-400 py-3 px-4 text-sm font-bold text-slate-950 hover:bg-amber-300 transition cursor-pointer flex items-center justify-center gap-2 shadow-lift"
                    >
                      <span>Search Catalog</span>
                      <span className="rounded-full bg-slate-950/15 px-2 py-0.5 text-xs font-extrabold">
                        {filteredScholarships.length}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-white/10">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <label htmlFor="search-gpa-range" className="text-xs font-bold text-brand-200 shrink-0">
                      Minimum GPA: <strong className="text-white text-sm">{searchGpa.toFixed(1)}</strong>
                    </label>
                    <input
                      id="search-gpa-range"
                      type="range"
                      min="2.0"
                      max="4.0"
                      step="0.1"
                      value={searchGpa}
                      onChange={(e) => setSearchGpa(parseFloat(e.target.value))}
                      className="w-36 accent-amber-400 cursor-pointer"
                    />
                    <span className="text-[11px] text-emerald-300 hidden sm:inline font-semibold">
                      {searchGpa >= 3.6 ? "🌟 Honors Qualified" : "✅ Good Eligibility"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs text-brand-200 mr-1 hidden md:inline">Quick Filters:</span>
                    {["Full Tuition", "Computer Science", "Medicine", "Germany", "East Africa"].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setSearchQuery(term);
                          navigate(`/scholarships?q=${encodeURIComponent(term)}`);
                        }}
                        className="rounded-xl border border-white/20 bg-white/10 px-2.5 py-1 text-xs text-white hover:bg-white/25 transition cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Quick Metrics Bar */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/15 pt-8 text-center">
            <div>
              <p className="text-3xl font-extrabold text-white">$14.2M+</p>
              <p className="text-xs text-brand-200 mt-1">Total Active Award Pool</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-white">98.4%</p>
              <p className="text-xs text-brand-200 mt-1">Algorithmic Match Accuracy</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-emerald-300">12,480+</p>
              <p className="text-xs text-brand-200 mt-1">Fayda Verified Scholars</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-amber-300">0%</p>
              <p className="text-xs text-brand-200 mt-1">Application Fees for Students</p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 2. INTERACTIVE HOLOGRAPHIC FAYDA ID CREDENTIAL SIMULATOR */}
      {/* ------------------------------------------------------------- */}
      <section className="relative -mt-8 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 z-20">
        <div className="overflow-hidden rounded-3xl border border-emerald-400/40 bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 p-6 sm:p-8 text-white shadow-lift">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Explainer Left Column */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3.5 py-1 text-xs font-bold text-emerald-300 uppercase tracking-wider">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                MOSIP Open-Source Identity Framework
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Ethiopia's Fayda National ID: Your Unfair Academic Advantage
              </h2>

              <p className="text-sm text-slate-300 leading-relaxed">
                ScholarMatch natively integrates with the National ID Program (NIDP). By tying your application to your
                biometric-deduplicated Fayda Identification Number (FIN), scholarship committees eliminate identity
                fraud and fast-track your file.
              </p>

              {/* Interactive Presets for the Simulator */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2">
                  Test-Drive Real Student Profiles:
                </p>
                <div className="flex flex-wrap gap-2">
                  {FAYDA_PRESETS.map((preset) => (
                    <button
                      key={preset.fin}
                      type="button"
                      onClick={() => loadFaydaPreset(preset)}
                      className={`text-xs px-3 py-1.5 rounded-xl border transition cursor-pointer ${
                        faydaInput === preset.fin
                          ? "bg-emerald-400 text-slate-950 font-bold border-emerald-400"
                          : "bg-white/10 text-slate-300 border-white/15 hover:bg-white/20"
                      }`}
                    >
                      {preset.label.split(" ")[0]} ({preset.gpa} GPA)
                    </button>
                  ))}
                </div>
              </div>

              {/* 3 Metric Pills */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-2xl bg-white/10 p-3 border border-white/10 text-center sm:text-left">
                  <p className="text-xs text-emerald-300 font-bold">12-Digit FIN</p>
                  <p className="text-[11px] text-slate-300 mt-0.5">Biometric ABIS Deduplication</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 border border-white/10 text-center sm:text-left">
                  <p className="text-xs text-emerald-300 font-bold">W3C Credential</p>
                  <p className="text-[11px] text-slate-300 mt-0.5">Cryptographically Signed</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 border border-white/10 text-center sm:text-left">
                  <p className="text-xs text-emerald-300 font-bold">+25% Boost</p>
                  <p className="text-[11px] text-slate-300 mt-0.5">Direct Sponsor Priority Score</p>
                </div>
              </div>
            </div>

            {/* Interactive Holographic Card Right Column */}
            <div className="lg:col-span-6">
              {/* Simulator Card Shell */}
              <div className="relative rounded-3xl border border-white/20 bg-gradient-to-br from-white/15 via-white/5 to-white/10 p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
                {/* Scanning Beam Animation when active */}
                {faydaState === "SCANNING" && (
                  <div className="absolute inset-0 z-30 pointer-events-none bg-gradient-to-b from-transparent via-emerald-400/30 to-transparent animate-pulse" />
                )}

                <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🇪🇹</span>
                    <div>
                      <p className="text-xs font-bold text-white tracking-wider uppercase">Fayda National ID Card</p>
                      <p className="text-[10px] text-emerald-400 font-mono">MOSIP Verifiable Credential</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFaydaTab("CARD")}
                      className={`text-[11px] px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                        faydaTab === "CARD" ? "bg-emerald-400 text-slate-950" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Card View
                    </button>
                    <button
                      type="button"
                      onClick={() => setFaydaTab("TECH_PROOF")}
                      className={`text-[11px] px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                        faydaTab === "TECH_PROOF" ? "bg-emerald-400 text-slate-950" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Crypto Proof
                    </button>
                  </div>
                </div>

                {faydaTab === "CARD" ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-12 gap-4 items-center">
                      {/* Avatar Hologram */}
                      <div className="col-span-4 flex flex-col items-center">
                        <div className="relative h-20 w-20 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 border-2 border-emerald-400/80 flex items-center justify-center text-white font-extrabold text-2xl shadow-lift overflow-hidden">
                          <span>{faydaStudentName.split(" ").map((n) => n[0]).slice(0, 2).join("")}</span>
                          <span className="absolute bottom-0 inset-x-0 bg-emerald-950/80 text-[9px] text-center text-emerald-300 py-0.5">
                            MOSIP
                          </span>
                        </div>
                        <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-emerald-300 font-semibold">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Authenticated
                        </span>
                      </div>

                      {/* Card Identity Details */}
                      <div className="col-span-8 space-y-1.5 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase">Legal Name</span>
                          <p className="font-bold text-white text-sm">{faydaStudentName}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase">Academic Major & GPA</span>
                          <p className="font-semibold text-slate-200">
                            {faydaStudentMajor} • <strong className="text-amber-300">{faydaStudentGpa} GPA</strong>
                          </p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase">National Digital ID (FIN)</span>
                          <p className="font-mono font-bold text-emerald-300 tracking-wider">{faydaInput}</p>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Input + Verify Button */}
                    <div className="pt-3 border-t border-white/10 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={faydaInput}
                          onChange={(e) => {
                            setFaydaInput(e.target.value);
                            setFaydaState("IDLE");
                          }}
                          placeholder="e.g. 8492-3019-4820"
                          maxLength={14}
                          className="flex-1 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 font-mono text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400"
                        />

                        <button
                          type="button"
                          onClick={() => triggerFaydaVerification()}
                          disabled={faydaState === "SCANNING"}
                          className="rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300 transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                        >
                          {faydaState === "SCANNING" ? (
                            <>
                              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                              <span>Validating...</span>
                            </>
                          ) : (
                            <span>Run Check</span>
                          )}
                        </button>
                      </div>

                      {faydaState === "VERIFIED" && (
                        <div className="rounded-xl bg-emerald-950/60 border border-emerald-500/40 p-2.5 text-[11px] text-emerald-200 flex items-center justify-between">
                          <span className="flex items-center gap-1.5">
                            <span className="text-emerald-400 font-bold">✓</span>
                            <span>MOSIP ABIS Hash: 0x9f4a...21e7 confirmed</span>
                          </span>
                          <span className="font-extrabold text-amber-300">+25% Priority Applied</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Tech Crypto Proof View */
                  <div className="space-y-2 font-mono text-[11px] text-slate-300 bg-slate-950/80 p-4 rounded-2xl border border-white/10">
                    <p className="text-emerald-400 font-bold">// W3C Verifiable Credential Payload</p>
                    <p className="text-slate-400">@context: ["https://www.w3.org/2018/credentials/v1"]</p>
                    <p>id: "urn:fayda:ethiopia:fin:{faydaInput.replace(/\D/g, "")}"</p>
                    <p>type: ["VerifiableCredential", "ScholarMatchVerifiedStudent"]</p>
                    <p>issuer: "did:fayda:nidp.gov.et"</p>
                    <p>issuanceDate: "2026-10-30T08:00:00Z"</p>
                    <p className="text-amber-300">credentialSubject: &#123;</p>
                    <p className="pl-4">name: "{faydaStudentName}",</p>
                    <p className="pl-4">gpaVerified: {faydaStudentGpa},</p>
                    <p className="pl-4">sybilResistant: true,</p>
                    <p className="pl-4">sponsorPriorityBoost: 1.25</p>
                    <p className="text-amber-300">&#125;</p>
                    <p className="text-emerald-400 pt-2 border-t border-white/10">
                      proof: &#123; type: "Ed25519Signature2020", status: "CRYPTOGRAPHICALLY_VALID" &#125;
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 3. INTERACTIVE DISCOVERY RADAR & EXPLORER (The Core Hub) */}
      {/* ------------------------------------------------------------- */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 mb-2">
              <span className="h-2 w-2 rounded-full bg-brand-600" />
              Dynamic Discovery Radar
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Curated Scholarship Opportunities
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-xl">
              Real-time match scoring based on your profile dials. Compare awards side-by-side or quick-preview full
              application criteria.
            </p>
          </div>

          {/* View Mode & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* View Switcher */}
            <div className="inline-flex rounded-xl bg-slate-200/80 p-1 border border-slate-300">
              <button
                type="button"
                onClick={() => setViewMode("GRID")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                  viewMode === "GRID" ? "bg-white text-brand-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Cards View
              </button>
              <button
                type="button"
                onClick={() => setViewMode("COMPARE")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer flex items-center gap-1 ${
                  viewMode === "COMPARE" ? "bg-white text-brand-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>Side-by-Side</span>
                <span className="rounded-full bg-brand-100 text-brand-700 px-1.5 py-0.2 text-[10px]">
                  {comparisonScholarships.length}
                </span>
              </button>
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"
            >
              <option value="MATCH">Sort by Match Score</option>
              <option value="FUNDING_HIGH">Highest Funding</option>
              <option value="GPA_LOW">Lowest Min GPA</option>
              <option value="DEADLINE">Approaching Deadline</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar">
          {[
            { id: "ALL", label: "🌟 All Curated" },
            { id: "FULLY_FUNDED", label: "🎓 100% Fully Funded" },
            { id: "STEM", label: "💻 STEM & AI" },
            { id: "HEALTH", label: "🩺 Medicine & Health" },
            { id: "REGIONAL", label: "🌍 African & Regional" },
            { id: "SAVED", label: `⭐ Saved (${savedIds.length})` },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeCategory === cat.id
                  ? "bg-brand-600 text-white shadow-soft"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* ------------------------------------------------------------- */}
        {/* VIEW MODE A: GRID CARDS VIEW */}
        {/* ------------------------------------------------------------- */}
        {viewMode === "GRID" && (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredScholarships.map((scholarship) => {
              const isSaved = savedIds.includes(scholarship.id);
              const isCompared = compareIds.includes(scholarship.id);

              return (
                <article
                  key={scholarship.id}
                  onClick={() => openPreview(scholarship)}
                  className="group relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    {/* Top Status & Actions */}
                    <div className="flex items-center justify-between gap-3 mb-3">
                      {/* Match Score Badge */}
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        {scholarship.matchScore}% Match
                      </span>

                      <div className="flex items-center gap-1.5">
                        {/* Compare toggle button */}
                        <button
                          type="button"
                          onClick={(e) => toggleCompare(scholarship.id, e)}
                          title={isCompared ? "Remove from comparison" : "Add to comparison"}
                          className={`h-8 px-2 rounded-xl text-[11px] font-bold transition cursor-pointer flex items-center gap-1 ${
                            isCompared
                              ? "bg-brand-600 text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          ⚖️ {isCompared ? "Comparing" : "Compare"}
                        </button>

                        {/* Save toggle button */}
                        <button
                          type="button"
                          onClick={(e) => toggleSave(scholarship.id, e)}
                          aria-label={isSaved ? "Remove from saved" : "Save scholarship"}
                          className={`h-8 w-8 rounded-xl flex items-center justify-center transition cursor-pointer ${
                            isSaved
                              ? "bg-amber-100 text-amber-700 font-bold"
                              : "bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                          }`}
                        >
                          <svg className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-brand-600 mb-1">{scholarship.provider}</p>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition leading-snug">
                      {scholarship.title}
                    </h3>

                    <p className="mt-2.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {scholarship.description}
                    </p>
                  </div>

                  {/* Metadata Footer */}
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {scholarship.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="text-[10px] bg-slate-100 text-slate-600 rounded-lg px-2 py-0.5 font-medium">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                      <div className="rounded-xl bg-slate-50 p-2 border border-slate-100">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Funding Value</p>
                        <p className="text-sm font-extrabold text-slate-900">
                          {scholarship.currency} {scholarship.fundingAmount.toLocaleString()}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-2 border border-slate-100">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Min Requirement</p>
                        <p className="text-sm font-extrabold text-emerald-600">{scholarship.minimumGPA}+ GPA</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-50">
                      <span className="text-slate-500">
                        📅 Due: <strong className="text-slate-700">{scholarship.deadline}</strong>
                      </span>
                      <span className="font-bold text-brand-600 group-hover:underline transition">
                        Quick Preview →
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW MODE B: SIDE-BY-SIDE COMPARISON MATRIX */}
        {/* ------------------------------------------------------------- */}
        {viewMode === "COMPARE" && (
          <div className="animate-fade-in mt-6 overflow-x-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-lift">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Side-by-Side Scholarship Comparison</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Comparing {comparisonScholarships.length} programs. Add or remove cards using the "Compare" button on any card.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setViewMode("GRID")}
                className="rounded-xl bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition cursor-pointer"
              >
                ← Back to Grid
              </button>
            </div>

            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="py-3 px-4 text-slate-500 font-bold uppercase w-1/4">Feature</th>
                  {comparisonScholarships.map((s) => (
                    <th key={s.id} className="py-3 px-4 text-slate-900 font-bold text-sm">
                      {s.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-500">Award Amount</td>
                  {comparisonScholarships.map((s) => (
                    <td key={s.id} className="py-3 px-4 font-extrabold text-brand-700 text-sm">
                      {s.currency} {s.fundingAmount.toLocaleString()}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-500">Monthly Living Stipend</td>
                  {comparisonScholarships.map((s) => (
                    <td key={s.id} className="py-3 px-4 text-emerald-700 font-bold">
                      {s.stipendMonthly || "Not specified"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-500">Fully Funded Status</td>
                  {comparisonScholarships.map((s) => (
                    <td key={s.id} className="py-3 px-4">
                      {s.isFullyFunded ? (
                        <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 font-bold">
                          100% Full Tuition
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 text-slate-600 px-2.5 py-0.5 font-semibold">
                          Partial Aid
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-500">Minimum GPA</td>
                  {comparisonScholarships.map((s) => (
                    <td key={s.id} className="py-3 px-4 font-bold text-slate-900">
                      {s.minimumGPA}+
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-500">Degree Level</td>
                  {comparisonScholarships.map((s) => (
                    <td key={s.id} className="py-3 px-4 text-slate-700 font-medium">
                      {s.degreeLevel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-500">Host Country / Region</td>
                  {comparisonScholarships.map((s) => (
                    <td key={s.id} className="py-3 px-4 text-slate-700 font-medium">
                      {s.country}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-500">Airfare & Relocation</td>
                  {comparisonScholarships.map((s) => (
                    <td key={s.id} className="py-3 px-4">
                      {s.airfareIncluded ? (
                        <span className="text-emerald-700 font-bold">✓ Included</span>
                      ) : (
                        <span className="text-slate-400">Not covered</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-500">Application Deadline</td>
                  {comparisonScholarships.map((s) => (
                    <td key={s.id} className="py-3 px-4 font-bold text-rose-600">
                      {s.deadline}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-4 font-bold text-slate-500">Action</td>
                  {comparisonScholarships.map((s) => (
                    <td key={s.id} className="py-4 px-4">
                      <Link
                        to={`/scholarships/${s.id}`}
                        className="rounded-xl bg-brand-600 px-4 py-2 font-bold text-white text-xs hover:bg-brand-700 transition inline-block shadow-sm"
                      >
                        Apply / Details →
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 4. INTERACTIVE FINANCIAL AID & COST-OF-LIVING SIMULATOR */}
      {/* ------------------------------------------------------------- */}
      <section className="bg-slate-100 py-20 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
        <div className="container-page max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="chip bg-brand-50 text-brand-700 font-bold mb-2">
              Educational Wealth Simulator
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Calculate Your Full Financial Aid Potential
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Simulate total package value including tuition waivers, monthly living stipends, and visa allowances
              based on your target study destination.
            </p>
          </div>

          <div className="card p-6 sm:p-10 bg-white border-slate-200 shadow-lift">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Controls */}
              <div className="lg:col-span-7 space-y-6 text-left">
                {/* 1. Country Destination */}
                <div>
                  <label className="label mb-2">1. Study Destination</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: "EUROPE", label: "Germany / EU", icon: "🇪🇺" },
                      { id: "UK", label: "United Kingdom", icon: "🇬🇧" },
                      { id: "USA", label: "United States", icon: "🇺🇸" },
                      { id: "ETHIOPIA", label: "East Africa / AAU", icon: "🇪🇹" },
                    ].map((dest) => (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => setCalcCountry(dest.id)}
                        className={`py-2.5 px-3 rounded-2xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                          calcCountry === dest.id
                            ? "bg-brand-600 text-white border-brand-600 shadow-soft"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <span>{dest.icon}</span>
                        <span>{dest.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Degree Level */}
                <div>
                  <label className="label mb-2">2. Target Degree Level</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "BACHELOR", label: "Bachelor's" },
                      { id: "MASTER", label: "Master's" },
                      { id: "PHD", label: "PhD / Research" },
                    ].map((deg) => (
                      <button
                        key={deg.id}
                        type="button"
                        onClick={() => setCalcDegree(deg.id)}
                        className={`py-2 px-3 rounded-2xl text-xs font-semibold border transition cursor-pointer text-center ${
                          calcDegree === deg.id
                            ? "bg-slate-900 text-white font-bold border-slate-900 shadow-sm"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {deg.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. GPA Dial */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label htmlFor="calc-gpa-input" className="label mb-0">3. Cumulative GPA:</label>
                    <span className="text-base font-extrabold text-brand-600">
                      {calcGpa.toFixed(2)} / 4.0
                    </span>
                  </div>
                  <input
                    id="calc-gpa-input"
                    type="range"
                    min="2.5"
                    max="4.0"
                    step="0.05"
                    value={calcGpa}
                    onChange={(e) => setCalcGpa(parseFloat(e.target.value))}
                    className="w-full accent-brand-600 cursor-pointer"
                  />
                </div>

                {/* 4. Housing Stipend Toggle */}
                <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Include Living & Housing Stipend?</p>
                    <p className="text-[11px] text-slate-500">Monthly allowance for rent, food, and transport</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCalcIncludeHousing((prev) => !prev)}
                    className={`h-6 w-11 rounded-full transition-colors relative cursor-pointer ${
                      calcIncludeHousing ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full bg-white absolute top-1 transition-transform ${
                        calcIncludeHousing ? "right-1" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Visual Breakdown Output Box */}
              <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-brand-950 via-brand-900 to-indigo-950 p-6 sm:p-8 text-white shadow-lift text-left">
                <span className="text-[11px] uppercase tracking-wider font-bold text-amber-300">
                  Estimated Total Award Package
                </span>
                <p className="text-4xl sm:text-5xl font-extrabold mt-2 text-white">
                  ${calculatedFinances.totalGrant.toLocaleString()}
                  <span className="text-xs text-brand-200 font-normal block sm:inline sm:ml-1.5">/ yr</span>
                </p>

                {/* Progress breakdown bars */}
                <div className="mt-5 space-y-3 pt-4 border-t border-white/10 text-xs">
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Tuition Coverage:</span>
                      <strong className="text-white">${calculatedFinances.tuitionValue.toLocaleString()}</strong>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-brand-400 rounded-full" style={{ width: "85%" }} />
                    </div>
                  </div>

                  {calcIncludeHousing && (
                    <div>
                      <div className="flex justify-between text-slate-300 mb-1">
                        <span>Living & Housing Stipend:</span>
                        <strong className="text-emerald-400">${calculatedFinances.stipendValue.toLocaleString()}</strong>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-emerald-400 rounded-full" style={{ width: "65%" }} />
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Travel, Visa & Insurance:</span>
                      <strong className="text-amber-300">${calculatedFinances.travelValue.toLocaleString()}</strong>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: "35%" }} />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-between text-[11px] text-brand-200 border-t border-white/10">
                    <span>Sponsor Fit Confidence:</span>
                    <strong className="text-emerald-300">{calculatedFinances.matchConfidence}</strong>
                  </div>
                </div>

                <Link
                  to={`/scholarships?degree=${calcDegree}&gpa=${calcGpa}`}
                  className="mt-6 block w-full rounded-2xl bg-amber-400 py-3 text-xs font-bold text-slate-950 hover:bg-amber-300 transition text-center shadow-lift"
                >
                  Explore Matched Programs →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 5. INTERACTIVE 5-STAGE SCHOLAR JOURNEY PIPELINE */}
      {/* ------------------------------------------------------------- */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl text-center">
        <div className="max-w-2xl mx-auto mb-12">
          <span className="chip bg-brand-50 text-brand-700 font-bold mb-2">
            Clear Roadmap
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            How You Go from Zero to Fully Funded
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Click through each stage to explore how the automated verification and sponsor matching pipeline works.
          </p>
        </div>

        {/* Step Tabs Horizontal */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-8">
          {JOURNEY_STEPS.map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setActiveJourneyStep(s.step)}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                activeJourneyStep === s.step
                  ? "border-brand-600 bg-brand-50 text-brand-900 shadow-soft"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-600">
                  Stage 0{s.step}
                </span>
                <span className="text-[10px] text-slate-400">{s.badge}</span>
              </div>
              <p className="font-bold text-xs text-slate-900 truncate">{s.title}</p>
            </button>
          ))}
        </div>

        {/* Active Stage Simulation Card */}
        {(() => {
          const activeStepData = JOURNEY_STEPS.find((s) => s.step === activeJourneyStep) || JOURNEY_STEPS[0];
          return (
            <div className="animate-fade-in rounded-3xl border border-slate-200 bg-gradient-to-r from-slate-900 via-indigo-950 to-brand-950 p-6 sm:p-10 text-white text-left shadow-lift">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <span className="chip bg-white/10 text-brand-200 border border-white/20 text-xs font-bold uppercase tracking-wider">
                    Stage {activeStepData.step} • {activeStepData.badge}
                  </span>
                  <h3 className="text-2xl font-extrabold text-white">{activeStepData.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{activeStepData.summary}</p>
                  <p className="text-xs text-emerald-300 font-semibold bg-emerald-500/15 border border-emerald-400/30 p-3 rounded-xl">
                    🌟 Key Advantage: {activeStepData.highlight}
                  </p>
                </div>

                <div className="lg:col-span-5 rounded-2xl bg-white/10 p-5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Automated Pipeline Telemetry</span>
                    <span className="text-[10px] text-emerald-400 font-mono">Status: ACTIVE</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase">Engine Operation:</span>
                      <p className="font-bold text-white">{activeStepData.simData.action}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase">Applicant Impact:</span>
                      <p className="font-bold text-emerald-400">{activeStepData.simData.benefit}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase">Security Guarantee:</span>
                      <p className="font-bold text-amber-300">{activeStepData.simData.risk}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 6. INTERACTIVE REAL-WORLD STUDENT SUCCESS STORIES */}
      {/* ------------------------------------------------------------- */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <span className="chip bg-brand-50 text-brand-700 font-bold mb-2">
              Real Impact
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              From Application to Full Scholarship
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Verified scholars in Ethiopia and worldwide who turned potential into global academic success.
            </p>
          </div>

          {/* Filter stories */}
          <div className="flex items-center gap-2">
            {["ALL", "STEM", "Engineering", "Medicine"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStoryFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  storyFilter === f
                    ? "bg-brand-600 text-white shadow-soft"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SUCCESS_STORIES.filter((s) => storyFilter === "ALL" || s.field === storyFilter).map((story) => (
            <div
              key={story.name}
              className="card card-hover p-6 border-slate-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-11 w-11 rounded-2xl bg-brand-600 text-white font-extrabold flex items-center justify-center text-sm shadow-soft">
                    {story.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-bold text-slate-900">{story.name}</h3>
                      {story.verifiedFayda && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          ✓ Fayda Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{story.institution}</p>
                  </div>
                </div>

                <blockquote className="text-xs text-slate-600 leading-relaxed italic mb-4">
                  "{story.quote}"
                </blockquote>

                {/* Expandable Advice Tip */}
                <button
                  type="button"
                  onClick={() =>
                    setExpandedStoryAdvice(expandedStoryAdvice === story.name ? null : story.name)
                  }
                  className="text-[11px] font-semibold text-brand-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>{expandedStoryAdvice === story.name ? "Hide strategy tip ▲" : "View winning strategy tip ▼"}</span>
                </button>

                {expandedStoryAdvice === story.name && (
                  <p className="animate-fade-in mt-2 p-2.5 rounded-xl bg-brand-50 border border-brand-200 text-[11px] text-brand-800">
                    {story.advice}
                  </p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-brand-600 truncate max-w-[150px]">{story.scholarship}</span>
                <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl">
                  {story.amount}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 7. PROVIDER / FOUNDATION SPOTLIGHT WITH INTERACTIVE REACH SLIDER */}
      {/* ------------------------------------------------------------- */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-brand-950 p-8 sm:p-12 text-white shadow-lift">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 text-left space-y-4">
              <span className="chip bg-white/10 text-brand-200 border border-white/20 text-xs font-bold uppercase tracking-wider">
                For Universities, Donors & Foundations
              </span>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Direct Your Scholarships to Verified High-Achievers
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Eliminate ghost candidates and fraudulent transcripts. Fayda digital identity authentication guarantees
                that 100% of your allocated budget supports legitimate, deserving scholars.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link
                  to="/scholarship-providers"
                  className="rounded-2xl bg-emerald-400 px-7 py-3.5 text-center text-sm font-bold text-slate-950 hover:bg-emerald-300 transition shadow-lift"
                >
                  Scholarship Provider Desk →
                </Link>
                <Link
                  to="/register"
                  className="rounded-2xl border border-white/20 bg-white/10 px-7 py-3.5 text-center text-sm font-semibold text-white hover:bg-white/20 transition"
                >
                  Register Foundation
                </Link>
              </div>
            </div>

            {/* Interactive Reach Simulator */}
            <div className="lg:col-span-5 rounded-2xl bg-white/10 p-6 border border-white/15 space-y-4 text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Grant Allocation Simulator
              </span>

              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-300">Annual Scholarship Budget:</span>
                  <span className="font-extrabold text-white text-sm">${providerBudget.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="5000"
                  max="100000"
                  step="5000"
                  value={providerBudget}
                  onChange={(e) => setProviderBudget(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-slate-400 text-[10px] uppercase">Estimated Scholars Funded</span>
                  <p className="font-extrabold text-emerald-400 text-lg mt-0.5">
                    {Math.max(1, Math.round(providerBudget / 5000))} Students
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-slate-400 text-[10px] uppercase">Verified Reach</span>
                  <p className="font-extrabold text-white text-lg mt-0.5">
                    {Math.round((providerBudget / 5000) * 850).toLocaleString()} Candidates
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 8. INTERACTIVE SEARCHABLE FAQ */}
      {/* ------------------------------------------------------------- */}
      <section className="mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8 text-center">
        <span className="chip bg-brand-50 text-brand-700 font-bold mb-2">
          Got Questions?
        </span>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Frequently Asked Questions
        </h2>

        {/* Live Search & Filter Bar */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
          <input
            type="search"
            value={faqSearch}
            onChange={(e) => setFaqSearch(e.target.value)}
            placeholder="Search FAQs (e.g. Fayda, GPA, free, sponsors)..."
            className="input flex-1"
          />

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            {["ALL", "Fayda ID", "Eligibility", "General"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFaqCategory(c)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  faqCategory === c
                    ? "bg-brand-600 text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Accordion Items */}
        <div className="mt-6 space-y-3 text-left">
          {filteredFaqs.map((faq, idx) => (
            <details
              key={idx}
              className="group card p-5 border-slate-200 transition hover:border-slate-300"
            >
              <summary className="flex items-center justify-between font-bold text-sm text-slate-900 list-none cursor-pointer">
                <span>{faq.question}</span>
                <span className="text-brand-600 transition group-open:rotate-180">▼</span>
              </summary>
              <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                {faq.answer}
              </p>
            </details>
          ))}
          {filteredFaqs.length === 0 && (
            <p className="text-slate-500 text-xs py-8">No questions match your search query.</p>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 9. FLOATING SHORTLIST & COMPARISON DOCK */}
      {/* ------------------------------------------------------------- */}
      {(savedIds.length > 0 || compareIds.length > 0) && (
        <aside
          aria-label="Shortlist and comparison dock"
          className="fixed bottom-5 inset-x-4 max-w-xl mx-auto z-40 animate-pop rounded-2xl border border-slate-800 bg-slate-900/95 p-3 shadow-2xl backdrop-blur-xl flex items-center justify-between gap-3 text-xs text-white"
        >
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 font-bold text-amber-300">
              <span>⭐</span>
              <span>{savedIds.length} Saved</span>
            </span>
            <span className="text-slate-500">•</span>
            <span className="flex items-center gap-1 font-bold text-emerald-400">
              <span>⚖️</span>
              <span>{compareIds.length} in Compare</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setViewMode("COMPARE");
                window.scrollTo({ top: 900, behavior: "smooth" });
              }}
              className="rounded-xl bg-brand-600 px-3.5 py-1.5 font-bold text-white hover:bg-brand-500 transition cursor-pointer"
            >
              Open Comparison Table
            </button>
            <button
              type="button"
              onClick={() => {
                setCompareIds([]);
              }}
              className="text-slate-400 hover:text-white transition px-2 py-1 text-[11px] cursor-pointer"
            >
              Clear
            </button>
          </div>
        </aside>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 10. ACCESSIBLE QUICK-PREVIEW DIALOG MODAL */}
      {/* ------------------------------------------------------------- */}
      <dialog
        ref={dialogRef}
        onCancel={closePreview}
        className="backdrop:bg-slate-950/70 backdrop:backdrop-blur-sm rounded-3xl p-0 shadow-2xl border border-slate-200 w-full max-w-lg m-auto animate-pop text-slate-900 bg-white overflow-hidden"
      >
        {previewScholarship && (
          <div className="p-6 sm:p-7 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="chip bg-brand-50 text-brand-700 font-bold text-xs">
                  {previewScholarship.category}
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                  {previewScholarship.title}
                </h3>
                <p className="text-xs text-slate-500">{previewScholarship.provider}</p>
              </div>

              <button
                type="button"
                onClick={closePreview}
                aria-label="Close dialog"
                className="rounded-full p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {previewScholarship.description}
            </p>

            {/* Quick Fact Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Award Value</span>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {previewScholarship.currency} {previewScholarship.fundingAmount.toLocaleString()}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Monthly Stipend</span>
                <p className="text-sm font-bold text-emerald-600 mt-0.5">
                  {previewScholarship.stipendMonthly || "Covered"}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Target Degree</span>
                <p className="text-sm font-bold text-slate-800 mt-0.5">{previewScholarship.degreeLevel}</p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Deadline</span>
                <p className="text-sm font-bold text-rose-600 mt-0.5">{previewScholarship.deadline}</p>
              </div>
            </div>

            {/* Included Perks */}
            {previewScholarship.perks && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                <p className="font-bold text-slate-800">Package Highlights:</p>
                {previewScholarship.perks.map((perk, i) => (
                  <p key={i} className="text-slate-600 flex items-start gap-1.5 text-[11px]">
                    <span className="text-emerald-600 font-bold shrink-0">✓</span>
                    <span>{perk}</span>
                  </p>
                ))}
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={(e) => toggleSave(previewScholarship.id, e)}
                className={`py-3 px-4 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  savedIds.includes(previewScholarship.id)
                    ? "bg-amber-100 text-amber-800 border border-amber-200"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <span>{savedIds.includes(previewScholarship.id) ? "★ Saved" : "☆ Save"}</span>
              </button>

              <Link
                to={`/scholarships/${previewScholarship.id}`}
                onClick={closePreview}
                className="flex-1 py-3 px-5 rounded-2xl bg-brand-600 text-white text-xs font-extrabold hover:bg-brand-700 transition text-center shadow-soft"
              >
                View Full Details & Apply →
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}

export default Home;
