const DAY_MS = 86400000;

function futureIso(daysFromNow) {
  return new Date(Date.now() + daysFromNow * DAY_MS).toISOString();
}

export const DEMO_STUDENT_PROFILE = {
  id: 1,
  userId: 1,
  university: "Addis Ababa University",
  country: "Ethiopia",
  residenceCountry: "Ethiopia",
  preferredCountries: ["Ethiopia", "Germany", "United Kingdom", "United States"],
  targetCountry: "Ethiopia",
  major: "Computer Science",
  fieldOfStudy: "Computer Science",
  degreeLevel: "BACHELOR",
  gpa: 3.85,
  graduationYear: 2027,
  academicYear: "Senior (4th Year)",
  language: "English, Amharic",
  skills: "TypeScript, React, PostgreSQL, Prisma, Distributed Systems, Machine Learning",
  interests: "AI for Education, Cloud Architecture, Research Computing",
  financialNeed: "FULL",
  isCvValidated: true,
  gpaMatchedInCv: true,
  cvFileName: "Abebe_Bikila_CV_2026.pdf",
  cvValidationNotes: "Verified academic & technical portfolio. GPA 3.85 detected cleanly.",
  isTranscriptValidated: true,
  gpaMatchedInTranscript: true,
  transcriptFileName: "AAU_Official_Transcript_Sem1_6.pdf",
  transcriptValidationNotes: "OCR verified against registrar seal. Cumulative GPA 3.85 confirmed.",
  profileCompletion: 100,
  verificationStatus: "VERIFIED",
};

export const DEMO_SCHOLARSHIPS = [
  {
    id: 101,
    title: "Mastercard Foundation Scholars Program",
    description:
      "Full financial, leadership, and academic fellowship for academically talented young Ethiopians pursuing undergraduate degrees in STEM and digital innovation.",
    provider: "Mastercard Foundation",
    country: "Ethiopia",
    degreeLevel: "BACHELOR",
    fieldOfStudy: "Computer Science & Engineering",
    minimumGPA: 3.2,
    fundingAmount: 45000,
    fundingType: "FULL_TUITION",
    currency: "USD",
    benefits:
      "100% tuition coverage, monthly living stipend, MacBook/laptop grant, health insurance, annual airfare, and global leadership mentorship.",
    awardsAvailable: 25,
    deadline: futureIso(12),
    eligibility:
      "Ethiopian citizens enrolled in accredited universities with strong academic merit (3.20+ GPA), leadership potential, and financial need.",
    requiredDocuments: [
      "ACADEMIC_TRANSCRIPT",
      "CURRICULUM_VITAE",
      "PERSONAL_STATEMENT",
      "RECOMMENDATION_LETTER",
    ],
    applicationURL: "https://mastercardfdn.org/scholars",
    imageURL:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    publicationStatus: "APPROVED",
    organizer: {
      id: 1,
      organizationName: "Mastercard Foundation",
      organizationType: "Foundation",
      verificationStatus: "VERIFIED",
    },
  },
  {
    id: 102,
    title: "University of Gondar Presidential STEM Excellence Grant",
    description:
      "Merit-based research & tuition fellowship hosted by the University of Gondar College of Informatics for top-performing computing & engineering undergraduates.",
    provider: "University of Gondar",
    country: "Ethiopia",
    degreeLevel: "BACHELOR",
    fieldOfStudy: "Computer Science & Software Engineering",
    minimumGPA: 3.5,
    fundingAmount: 32000,
    fundingType: "FULL_TUITION",
    currency: "USD",
    benefits:
      "Full tuition waiver, dedicated informatics research lab stipend, thesis hardware grant, and faculty mentorship.",
    awardsAvailable: 15,
    deadline: futureIso(6),
    eligibility:
      "Undergraduate students in Computer Science, Software Engineering, or Information Systems with minimum cumulative GPA of 3.50.",
    requiredDocuments: ["ACADEMIC_TRANSCRIPT", "CURRICULUM_VITAE", "PERSONAL_STATEMENT"],
    applicationURL: "https://www.uog.edu.et",
    imageURL:
      "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    publicationStatus: "APPROVED",
    organizer: {
      id: 2,
      organizationName: "University of Gondar",
      organizationType: "University",
      verificationStatus: "VERIFIED",
    },
  },
  {
    id: 103,
    title: "DAAD Postgraduate Study & Research Scholarships",
    description:
      "Prestigious German Academic Exchange Service award supporting high-achieving graduates entering engineering, informatics, and applied sciences programs in Germany.",
    provider: "DAAD Germany",
    country: "Germany",
    degreeLevel: "MASTER",
    fieldOfStudy: "Engineering & Computer Science",
    minimumGPA: 3.0,
    fundingAmount: 34000,
    fundingType: "FULL_TUITION",
    currency: "EUR",
    benefits:
      "Full tuition waiver, EUR 992 monthly stipend, transatlantic travel allowance, health insurance, and preparatory German course.",
    awardsAvailable: 18,
    deadline: futureIso(19),
    eligibility:
      "Graduating seniors or bachelor holders with strong academic record (3.0+ GPA) and English or German language proficiency.",
    requiredDocuments: [
      "ACADEMIC_TRANSCRIPT",
      "ACADEMIC_CERTIFICATE",
      "CURRICULUM_VITAE",
      "RECOMMENDATION_LETTER",
    ],
    applicationURL: "https://www.daad.de",
    imageURL:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    publicationStatus: "APPROVED",
    organizer: {
      id: 3,
      organizationName: "DAAD Germany",
      organizationType: "Government",
      verificationStatus: "VERIFIED",
    },
  },
  {
    id: 104,
    title: "Chevening Global Leadership Scholarships",
    description:
      "The UK government's flagship international scholarship programme developing future leaders across technology policy, public innovation, and computer science.",
    provider: "UK Foreign & Commonwealth Office",
    country: "United Kingdom",
    degreeLevel: "MASTER",
    fieldOfStudy: "Public Policy, Data Science & Technology",
    minimumGPA: 3.3,
    fundingAmount: 42000,
    fundingType: "FULL_TUITION",
    currency: "GBP",
    benefits:
      "Full UK university tuition fees, generous monthly living stipend, round-trip flights, arrival allowance, and Chevening Alumni network.",
    awardsAvailable: 10,
    deadline: futureIso(9),
    eligibility:
      "Equivalent to upper second-class 2:1 honours degree (3.30+ GPA) with demonstrated leadership impact and community service.",
    requiredDocuments: [
      "ACADEMIC_TRANSCRIPT",
      "CURRICULUM_VITAE",
      "PERSONAL_STATEMENT",
      "RECOMMENDATION_LETTER",
    ],
    applicationURL: "https://www.chevening.org",
    imageURL:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    publicationStatus: "APPROVED",
    organizer: {
      id: 4,
      organizationName: "Chevening / FCDO",
      organizationType: "Government",
      verificationStatus: "VERIFIED",
    },
  },
  {
    id: 105,
    title: "Ethiopian AI Institute Research Fellowship",
    description:
      "Annual research residency and tuition grant for Ethiopian computer scientists advancing Natural Language Processing, Computer Vision, and Robotics.",
    provider: "Ethiopian AI Institute",
    country: "Ethiopia",
    degreeLevel: "BACHELOR",
    fieldOfStudy: "Artificial Intelligence & Computer Science",
    minimumGPA: 3.25,
    fundingAmount: 18500,
    fundingType: "STIPEND_INCLUDED",
    currency: "USD",
    benefits:
      "Monthly research stipend, GPU cluster access, international conference travel sponsorship, and senior AI scientist mentorship.",
    awardsAvailable: 12,
    deadline: futureIso(28),
    eligibility:
      "Ethiopian students in Computer Science, Software Engineering, or Applied Mathematics with verifiable ML/AI coursework.",
    requiredDocuments: ["ACADEMIC_TRANSCRIPT", "CURRICULUM_VITAE", "PERSONAL_STATEMENT"],
    applicationURL: "https://ai.gov.et",
    imageURL:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    publicationStatus: "APPROVED",
    organizer: {
      id: 5,
      organizationName: "Ethiopian AI Institute",
      organizationType: "Government",
      verificationStatus: "VERIFIED",
    },
  },
  {
    id: 106,
    title: "Fulbright Visiting Research & Tech Scholars Award",
    description:
      "Comprehensive US Department of State fellowship supporting emerging technologists and researchers pursuing graduate study across top US universities.",
    provider: "US Department of State",
    country: "United States",
    degreeLevel: "MASTER",
    fieldOfStudy: "Computer Science & Digital Innovation",
    minimumGPA: 3.4,
    fundingAmount: 52000,
    fundingType: "FULL_TUITION",
    currency: "USD",
    benefits:
      "Full tuition, monthly maintenance stipend, J-1 health coverage, book allowance, and round-trip international flights.",
    awardsAvailable: 8,
    deadline: futureIso(42),
    eligibility:
      "Strong academic excellence (3.40+ GPA), leadership track record, and commitment to knowledge exchange.",
    requiredDocuments: [
      "ACADEMIC_TRANSCRIPT",
      "ACADEMIC_CERTIFICATE",
      "CURRICULUM_VITAE",
      "RECOMMENDATION_LETTER",
    ],
    applicationURL: "https://foreign.fulbrightonline.org",
    imageURL:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    publicationStatus: "APPROVED",
    organizer: {
      id: 6,
      organizationName: "Fulbright Commission",
      organizationType: "Government",
      verificationStatus: "VERIFIED",
    },
  },
];

export const DEGREE_DISPLAY = {
  DIPLOMA: "Diploma",
  BACHELOR: "Bachelor's",
  MASTER: "Master's",
  PHD: "PhD",
};

export function isFullFunding(scholarship = {}) {
  if (scholarship.fundingType === "FULL_TUITION") return true;
  if ((Number(scholarship.fundingAmount) || 0) >= 30000) return true;
  return /full\s+tuition|100%\s+tuition|full\s+coverage/i.test(
    `${scholarship.benefits || ""} ${scholarship.description || ""}`
  );
}

export function formatScholarshipFunding(scholarship = {}) {
  const amount = Number(scholarship.fundingAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return isFullFunding(scholarship) ? "Full Tuition" : "See Benefits";
  }
  const currency = scholarship.currency || "USD";
  const prefix =
    currency === "USD" ? "$" : currency === "EUR" ? "€" : currency === "GBP" ? "£" : `${currency} `;
  return `${prefix}${amount.toLocaleString()}`;
}

export function getDaysRemaining(deadline) {
  if (!deadline) return null;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return null;
  return Math.ceil((date.getTime() - Date.now()) / DAY_MS);
}

export function getDeadlineBadge(deadline) {
  const days = getDaysRemaining(deadline);
  if (days === null) {
    return { text: "Rolling", urgent: false, closed: false };
  }
  if (days < 0) {
    return { text: "Closed", urgent: false, closed: true };
  }
  if (days === 0) {
    return { text: "Due today", urgent: true, closed: false };
  }
  if (days <= 14) {
    return {
      text: days === 1 ? "1 day left" : `${days} days left`,
      urgent: true,
      closed: false,
    };
  }
  return { text: `${days} days left`, urgent: false, closed: false };
}

/**
 * Mirrors backend/src/utils/scholarshipMatch.js and adds criterion-level scores
 * for the interactive Match Breakdown bar chart.
 */
export function computeMatchBreakdown(profile = {}, scholarship = {}, recommendation = null) {
  const safeProfile = profile || {};
  const studentGpa =
    safeProfile.gpa !== null && safeProfile.gpa !== undefined ? Number(safeProfile.gpa) : null;
  const minGpa =
    scholarship.minimumGPA !== null && scholarship.minimumGPA !== undefined
      ? Number(scholarship.minimumGPA)
      : null;

  let gpaPct = 88;
  let gpaMatched = true;
  if (minGpa !== null && studentGpa !== null) {
    if (studentGpa >= minGpa) {
      const margin = Math.min(0.6, studentGpa - minGpa);
      gpaPct = Math.round(86 + (margin / 0.6) * 14);
      gpaMatched = true;
    } else {
      gpaPct = Math.max(35, Math.round((studentGpa / minGpa) * 75));
      gpaMatched = false;
    }
  }

  const studentField = String(safeProfile.fieldOfStudy || safeProfile.major || "")
    .trim()
    .toLowerCase();
  const targetField = String(scholarship.fieldOfStudy || "").trim().toLowerCase();
  let fieldPct = 78;
  let fieldMatched = false;
  if (!targetField || !studentField || /all\s+academic/i.test(targetField)) {
    fieldPct = 86;
    fieldMatched = true;
  } else if (
    targetField.includes(studentField) ||
    studentField.includes(targetField) ||
    studentField
      .split(/[\s,&/]+/)
      .filter((w) => w.length > 3)
      .some((w) => targetField.includes(w))
  ) {
    fieldPct = 96;
    fieldMatched = true;
  } else {
    fieldPct = 58;
  }

  const studentDegree = String(safeProfile.degreeLevel || "").toUpperCase();
  const targetDegree = String(scholarship.degreeLevel || "").toUpperCase();
  let degreePct = 84;
  let degreeMatched = true;
  if (studentDegree && targetDegree) {
    if (studentDegree === targetDegree) {
      degreePct = 100;
      degreeMatched = true;
    } else if (studentDegree === "BACHELOR" && targetDegree === "MASTER") {
      // Graduating seniors often qualify for upcoming Master's fellowships
      degreePct = 76;
      degreeMatched = false;
    } else {
      degreePct = 62;
      degreeMatched = false;
    }
  }

  const preferredCountries = Array.isArray(safeProfile.preferredCountries)
    ? safeProfile.preferredCountries
    : [];
  const countryStrings = [
    ...preferredCountries,
    safeProfile.targetCountry,
    safeProfile.destinationPreference,
    safeProfile.country,
  ]
    .filter(Boolean)
    .map((c) => String(c).toLowerCase());
  const schCountry = String(scholarship.country || "").toLowerCase();
  const countryMatched =
    !schCountry ||
    /global|worldwide|international|any/i.test(schCountry) ||
    countryStrings.some(
      (c) =>
        /global|worldwide|any/i.test(c) || c.includes(schCountry) || schCountry.includes(c)
    );
  const countryPct = countryMatched ? 95 : 64;

  const computedScore = Math.min(
    99,
    Math.round(gpaPct * 0.34 + fieldPct * 0.3 + degreePct * 0.22 + countryPct * 0.14)
  );
  const score =
    recommendation?.score !== undefined && recommendation?.score !== null
      ? Math.round(Number(recommendation.score))
      : computedScore;

  const whyPills = [];
  if (gpaMatched && studentGpa !== null) {
    whyPills.push(`${studentGpa.toFixed(2)} GPA Qualified`);
  }
  if (fieldMatched && (safeProfile.major || safeProfile.fieldOfStudy)) {
    whyPills.push(`${safeProfile.major || safeProfile.fieldOfStudy} Major`);
  }
  if (safeProfile.isTranscriptValidated) {
    whyPills.push("Verified Transcript");
  } else if (safeProfile.isCvValidated) {
    whyPills.push("Validated CV");
  }
  if (degreeMatched && targetDegree) {
    whyPills.push(`${DEGREE_DISPLAY[targetDegree] || targetDegree} Track`);
  }
  if (whyPills.length === 0 && recommendation?.reasons?.length) {
    whyPills.push(...recommendation.reasons.slice(0, 3));
  }

  return {
    score,
    whyPills: whyPills.slice(0, 3),
    criteria: [
      {
        key: "gpa",
        label: "GPA Fit",
        score: gpaPct,
        matched: gpaMatched,
        detail:
          studentGpa !== null
            ? `${studentGpa.toFixed(2)} vs ${minGpa !== null ? `${minGpa.toFixed(2)} min` : "Open"}`
            : "Add GPA",
      },
      {
        key: "field",
        label: "Field",
        score: fieldPct,
        matched: fieldMatched,
        detail: scholarship.fieldOfStudy || "All Disciplines",
      },
      {
        key: "degree",
        label: "Degree",
        score: degreePct,
        matched: degreeMatched,
        detail: DEGREE_DISPLAY[targetDegree] || scholarship.degreeLevel || "Any Level",
      },
      {
        key: "country",
        label: "Location",
        score: countryPct,
        matched: countryMatched,
        detail: scholarship.country || "Global",
      },
    ],
  };
}

export function getProviderInitials(name = "") {
  const words = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "SM";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
