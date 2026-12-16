const DAY_MS = 86400000;

function futureIso(days) {
  return new Date(Date.now() + days * DAY_MS).toISOString();
}

function pastIso(days) {
  return new Date(Date.now() - days * DAY_MS).toISOString();
}

export const DEMO_PROVIDER_PROFILE = {
  id: 1,
  userId: 2,
  organizationName: "University of Gondar",
  orgName: "University of Gondar",
  organizationType: "Public Research University",
  country: "Ethiopia",
  website: "https://uog.edu.et",
  contactEmail: "admissions@uog.edu.et",
  officialEmail: "admissions@uog.edu.et",
  phone: "+251581141231",
  licenseNumber: "HERQA-ET-2026-UOG-01",
  description:
    "Founded in 1954, the University of Gondar is one of Ethiopia's premier research universities, championing postgraduate excellence in Computer Science, Informatics, Public Health, and Sustainable Engineering.",
  isVerified: true,
  verificationStatus: "VERIFIED",
  isTrustedDomain: true,
  docMatchesOrgName: true,
  verificationDocFileName: "UOG_HERQA_Accreditation_Charter_2026.pdf",
  verificationDocUrl: "https://uog.edu.et/accreditation/charter-2026.pdf",
  logoDataUrl: "",
};

export const DEMO_PROVIDER_SCHOLARSHIPS = [
  {
    id: 201,
    title: "MSc in Computer Science Excellence Grant",
    description:
      "Full tuition and research fellowship for top-performing graduates entering the MSc in Computer Science & Distributed Systems track at University of Gondar.",
    provider: "University of Gondar",
    country: "Ethiopia",
    degreeLevel: "MASTER",
    fieldOfStudy: "Computer Science, Artificial Intelligence, Distributed Systems",
    minimumGPA: 3.5,
    fundingAmount: 24000,
    fundingType: "FULL_TUITION",
    currency: "USD",
    benefits: "100% tuition waiver, monthly research stipend, HPC cluster access, and thesis travel grant.",
    awardsAvailable: 18,
    deadline: futureIso(14),
    eligibility: "Minimum 3.50 cumulative GPA with verified BSc transcript in CS or Software Engineering.",
    requiredDocuments: ["ACADEMIC_TRANSCRIPT", "CURRICULUM_VITAE", "PERSONAL_STATEMENT", "RECOMMENDATION_LETTER"],
    applicationURL: "https://uog.edu.et/scholarships/msc-cs-excellence",
    imageURL:
      "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    publicationStatus: "APPROVED",
  },
  {
    id: 202,
    title: "East Africa AI & Health Informatics Fellowship",
    description:
      "Interdisciplinary postgraduate award bridging Machine Learning, Medical Imaging, and Digital Public Health Infrastructure across East Africa.",
    provider: "University of Gondar",
    country: "Ethiopia",
    degreeLevel: "PHD",
    fieldOfStudy: "Artificial Intelligence, Data Science & AI, Biomedical Engineering",
    minimumGPA: 3.6,
    fundingAmount: 38000,
    fundingType: "STIPEND_INCLUDED",
    currency: "USD",
    benefits: "Full doctoral funding, lab residency stipend, international conference travel, and dataset grant.",
    awardsAvailable: 8,
    deadline: futureIso(7),
    eligibility: "Master's degree in Computer Science, Data Science, or Biomedical Engineering with 3.60+ GPA.",
    requiredDocuments: ["ACADEMIC_TRANSCRIPT", "CURRICULUM_VITAE", "PERSONAL_STATEMENT"],
    applicationURL: "https://uog.edu.et/scholarships/ai-health-fellowship",
    imageURL:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    publicationStatus: "APPROVED",
  },
  {
    id: 203,
    title: "Undergraduate STEM Leadership Merit Award",
    description:
      "Merit-based tuition and campus innovation award for incoming and continuing Software Engineering and Electrical Engineering undergraduates.",
    provider: "University of Gondar",
    country: "Ethiopia",
    degreeLevel: "BACHELOR",
    fieldOfStudy: "Software Engineering, Electrical Engineering, Computer Science",
    minimumGPA: 3.25,
    fundingAmount: 12000,
    fundingType: "PARTIAL",
    currency: "USD",
    benefits: "Tuition scholarship, engineering lab fee waiver, and mentorship from senior faculty.",
    awardsAvailable: 30,
    deadline: futureIso(29),
    eligibility: "Enrolled BSc STEM students maintaining a 3.25+ cumulative GPA.",
    requiredDocuments: ["ACADEMIC_TRANSCRIPT", "CURRICULUM_VITAE"],
    applicationURL: "https://uog.edu.et/scholarships/stem-leadership",
    imageURL:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    publicationStatus: "APPROVED",
  },
];

export const DEMO_PROVIDER_APPLICATIONS = [
  {
    id: 901,
    scholarshipId: 201,
    status: "PENDING",
    matchScore: 96,
    appliedAt: pastIso(2),
    coverLetter:
      "My undergraduate thesis at Addis Ababa University focused on fault-tolerant distributed inference for low-bandwidth educational networks. Joining the University of Gondar's MSc in Computer Science Excellence Grant cohort will allow me to scale this research across regional university campuses.",
    scholarship: DEMO_PROVIDER_SCHOLARSHIPS[0],
    user: {
      id: 11,
      name: "Abebe Bikila",
      email: "abebe.bikila@aau.edu.et",
      profile: {
        university: "Addis Ababa University",
        country: "Ethiopia",
        major: "Computer Science",
        fieldOfStudy: "Computer Science",
        degreeLevel: "MASTER",
        gpa: 3.85,
        graduationYear: 2026,
        skills: "Distributed Systems, Python, Go, PostgreSQL, PyTorch, React",
        isCvValidated: true,
        gpaMatchedInCv: true,
        cvFileName: "Abebe_Bikila_Research_CV.pdf",
        cvValidationNotes: "CV parsed cleanly: 2 peer-reviewed workshop papers & 3.85 GPA confirmed.",
        isTranscriptValidated: true,
        gpaMatchedInTranscript: true,
        transcriptFileName: "AAU_Official_Transcript_2026.pdf",
        transcriptValidationNotes: "OCR verified against AAU Registrar seal. Cumulative GPA 3.85 / 4.00.",
      },
    },
  },
  {
    id: 902,
    scholarshipId: 201,
    status: "SHORTLISTED",
    matchScore: 92,
    appliedAt: pastIso(4),
    coverLetter:
      "Having graduated top 3% in Software Engineering at Bahir Dar University, I built an Amharic OCR pipeline for digitized campus archives and hope to deepen my NLP systems research at Gondar.",
    scholarship: DEMO_PROVIDER_SCHOLARSHIPS[0],
    user: {
      id: 12,
      name: "Selamawit Tadesse",
      email: "selam.tadesse@bdu.edu.et",
      profile: {
        university: "Bahir Dar University",
        country: "Ethiopia",
        major: "Software Engineering",
        fieldOfStudy: "Computer Science",
        degreeLevel: "MASTER",
        gpa: 3.74,
        graduationYear: 2026,
        skills: "NLP, TensorFlow, TypeScript, Docker, System Design",
        isCvValidated: true,
        gpaMatchedInCv: true,
        cvFileName: "Selamawit_Tadesse_CV.pdf",
        cvValidationNotes: "Verified software engineering internships & open-source NLP contributions.",
        isTranscriptValidated: true,
        gpaMatchedInTranscript: true,
        transcriptFileName: "BDU_Registrar_Transcript.pdf",
        transcriptValidationNotes: "OCR verified official transcript. Cumulative GPA 3.74 confirmed.",
      },
    },
  },
  {
    id: 903,
    scholarshipId: 202,
    status: "UNDER_REVIEW",
    matchScore: 89,
    appliedAt: pastIso(5),
    coverLetter:
      "My MSc work in clinical decision support models for rural clinics aligns directly with the East Africa AI & Health Informatics Fellowship.",
    scholarship: DEMO_PROVIDER_SCHOLARSHIPS[1],
    user: {
      id: 13,
      name: "Hana Girma",
      email: "hana.girma@ju.edu.et",
      profile: {
        university: "Jimma University",
        country: "Ethiopia",
        major: "Biomedical & Health Informatics",
        fieldOfStudy: "Data Science & AI",
        degreeLevel: "PHD",
        gpa: 3.68,
        graduationYear: 2025,
        skills: "Medical Imaging, R, Python, FHIR, Epidemiology Analytics",
        isCvValidated: true,
        gpaMatchedInCv: true,
        cvFileName: "Hana_Girma_Academic_CV.pdf",
        cvValidationNotes: "CV validated. 4 years of clinical informatics research experience.",
        isTranscriptValidated: true,
        gpaMatchedInTranscript: true,
        transcriptFileName: "Jimma_MSc_Transcript_OCR.pdf",
        transcriptValidationNotes: "OCR verified MSc cumulative GPA 3.68 / 4.00.",
      },
    },
  },
  {
    id: 904,
    scholarshipId: 201,
    status: "PENDING",
    matchScore: 73,
    appliedAt: pastIso(1),
    coverLetter:
      "I am eager to pursue graduate studies in Computer Science and bring 2 years of enterprise backend experience.",
    scholarship: DEMO_PROVIDER_SCHOLARSHIPS[0],
    user: {
      id: 14,
      name: "Dawit Mekonnen",
      email: "dawit.mekonnen@hu.edu.et",
      profile: {
        university: "Hawassa University",
        country: "Ethiopia",
        major: "Information Technology",
        fieldOfStudy: "Computer Science",
        degreeLevel: "MASTER",
        gpa: 3.18,
        graduationYear: 2025,
        skills: "Java, Spring Boot, SQL, Linux Administration",
        isCvValidated: true,
        gpaMatchedInCv: false,
        cvFileName: "Dawit_Mekonnen_CV.pdf",
        cvValidationNotes: "CV lists 3.30 GPA, which differs from OCR transcript (3.18) and scholarship min (3.50).",
        isTranscriptValidated: true,
        gpaMatchedInTranscript: false,
        transcriptFileName: "Hawassa_Official_Transcript.pdf",
        transcriptValidationNotes: "OCR Flag: Extracted GPA 3.18 is below scholarship minimum (3.50).",
      },
    },
  },
  {
    id: 905,
    scholarshipId: 203,
    status: "ACCEPTED",
    matchScore: 94,
    appliedAt: pastIso(9),
    coverLetter:
      "As a sophomore honors student in Software Engineering, I lead the campus robotics workshop and maintain a 3.91 GPA.",
    scholarship: DEMO_PROVIDER_SCHOLARSHIPS[2],
    user: {
      id: 15,
      name: "Mekdes Alemu",
      email: "mekdes.alemu@uog.edu.et",
      profile: {
        university: "University of Gondar",
        country: "Ethiopia",
        major: "Software Engineering",
        fieldOfStudy: "Software Engineering",
        degreeLevel: "BACHELOR",
        gpa: 3.91,
        graduationYear: 2028,
        skills: "C++, Embedded Systems, React, Algorithms",
        isCvValidated: true,
        gpaMatchedInCv: true,
        cvFileName: "Mekdes_Alemu_CV.pdf",
        cvValidationNotes: "CV validated. Dean's List honors for 3 consecutive semesters.",
        isTranscriptValidated: true,
        gpaMatchedInTranscript: true,
        transcriptFileName: "UOG_Transcript_Mekdes.pdf",
        transcriptValidationNotes: "OCR verified GPA 3.91 / 4.00 against UoG Registrar.",
      },
    },
  },
];

export const BANNER_PRESETS = [
  {
    label: "Gondar Campus",
    url: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "AI & Computing Lab",
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Scholar Cohort",
    url: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Academic Library",
    url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80",
  },
];

export const REQUIRED_DOCUMENT_OPTIONS = [
  { id: "ACADEMIC_TRANSCRIPT", label: "Official Academic Transcript" },
  { id: "CURRICULUM_VITAE", label: "Curriculum Vitae (CV)" },
  { id: "PERSONAL_STATEMENT", label: "Statement of Purpose" },
  { id: "RECOMMENDATION_LETTER", label: "Recommendation Letter" },
  { id: "ACADEMIC_CERTIFICATE", label: "Degree Certificate" },
  { id: "IDENTITY_DOCUMENT", label: "National ID / Passport" },
];

export function hasGpaMismatch(application = {}) {
  const profile = application.user?.profile || {};
  const minGpa = application.scholarship?.minimumGPA;
  const studentGpa = profile.gpa !== null && profile.gpa !== undefined ? Number(profile.gpa) : null;
  if (profile.gpaMatchedInTranscript === false) return true;
  if (minGpa !== null && minGpa !== undefined && studentGpa !== null && studentGpa < Number(minGpa)) {
    return true;
  }
  return false;
}

export function getCandidateAuditStatus(application = {}) {
  const profile = application.user?.profile || {};
  const cvOk = profile.isCvValidated !== false; // default true if not explicitly false in demo
  const mismatch = hasGpaMismatch(application);
  const transcriptOk = profile.isTranscriptValidated !== false && !mismatch;

  return {
    cvOk,
    transcriptOk,
    mismatch,
  };
}

export const EXECUTIVE_STATUS_STYLE = {
  PENDING: {
    label: "Pending Review",
    pillClass: "border-[#D97706]/30 bg-[#FEF3C7] text-[#B45309]",
  },
  SUBMITTED: {
    label: "Pending Review",
    pillClass: "border-[#D97706]/30 bg-[#FEF3C7] text-[#B45309]",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    pillClass: "border-[#E7E5E4] bg-[#F9F8F6] text-[#1C1917]",
  },
  SHORTLISTED: {
    label: "Shortlisted",
    pillClass: "border-[#047857]/30 bg-[#D1FAE5]/60 text-[#064E3B]",
  },
  ACCEPTED: {
    label: "Accepted",
    pillClass: "border-[#047857]/40 bg-[#D1FAE5] text-[#047857]",
  },
  APPROVED: {
    label: "Accepted",
    pillClass: "border-[#047857]/40 bg-[#D1FAE5] text-[#047857]",
  },
  REJECTED: {
    label: "Rejected",
    pillClass: "border-[#BE123C]/25 bg-[#FFE4E6] text-[#BE123C]",
  },
  WITHDRAWN: {
    label: "Withdrawn",
    pillClass: "border-[#E7E5E4] bg-[#F9F8F6] text-[#57534E]",
  },
};
