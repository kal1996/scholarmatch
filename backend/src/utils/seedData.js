const bcrypt = require("bcryptjs");

const DEFAULT_HASHED_PASSWORD = bcrypt.hashSync("Password123!", 10);

const defaultUsers = [
  {
    id: 1,
    name: "Abebe Bikila",
    email: "student@scholarmatch.com",
    password: DEFAULT_HASHED_PASSWORD,
    role: "STUDENT",
    faydaId: "1234 5678 9012",
    createdAt: new Date("2026-01-10T10:00:00Z"),
    updatedAt: new Date("2026-01-10T10:00:00Z"),
  },
  {
    id: 2,
    name: "Mastercard Foundation Representative",
    email: "organizer@scholarmatch.com",
    password: DEFAULT_HASHED_PASSWORD,
    role: "ORGANIZER",
    faydaId: null,
    createdAt: new Date("2026-01-05T09:00:00Z"),
    updatedAt: new Date("2026-01-05T09:00:00Z"),
  },
  {
    id: 3,
    name: "System Administrator",
    email: "admin@scholarmatch.com",
    password: DEFAULT_HASHED_PASSWORD,
    role: "ADMIN",
    faydaId: null,
    createdAt: new Date("2026-01-01T08:00:00Z"),
    updatedAt: new Date("2026-01-01T08:00:00Z"),
  },
];

const defaultStudentProfiles = [
  {
    id: 1,
    userId: 1,
    phone: "+251911223344",
    university: "Addis Ababa University",
    country: "Ethiopia",
    major: "Computer Science",
    degreeLevel: "BACHELOR",
    gpa: 3.82,
    graduationYear: 2027,
    language: "Amharic, English",
    skills: "Python, JavaScript, React, Machine Learning, Data Structures",
    interests: "Artificial Intelligence, Educational Tech, Open Source",
    createdAt: new Date("2026-01-10T10:05:00Z"),
    updatedAt: new Date("2026-01-10T10:05:00Z"),
  },
];

const defaultOrganizerProfiles = [
  {
    id: 1,
    userId: 2,
    organizationName: "Mastercard Foundation",
    country: "Ethiopia",
    description: "Empowering young Africans through education and financial inclusion.",
    website: "https://mastercardfdn.org",
    contactEmail: "scholarships@mastercardfdn.org",
    phone: "+251115500000",
    createdAt: new Date("2026-01-05T09:05:00Z"),
    updatedAt: new Date("2026-01-05T09:05:00Z"),
  },
];

const defaultScholarships = [
  {
    id: 1,
    title: "Mastercard Foundation Scholars Program",
    description:
      "Full financial and academic support for academically talented young Ethiopians facing financial barriers, pursuing undergraduate and graduate studies.",
    provider: "Mastercard Foundation",
    country: "Ethiopia",
    degreeLevel: "BACHELOR",
    fieldOfStudy: "Computer Science",
    minimumGPA: 3.2,
    fundingAmount: 45000,
    currency: "USD",
    deadline: new Date("2026-12-15T23:59:59Z"),
    eligibility:
      "Open to high-achieving Ethiopian students with proven leadership potential and financial need.",
    applicationURL: "https://mastercardfdn.org/scholars",
    imageURL:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    organizerId: 1,
    createdAt: new Date("2026-01-15T12:00:00Z"),
    updatedAt: new Date("2026-01-15T12:00:00Z"),
  },
  {
    id: 2,
    title: "DAAD Postgraduate Study Scholarships",
    description:
      "Full scholarship offering graduates from developing countries the opportunity to pursue postgraduate study at state or state-recognized German universities.",
    provider: "DAAD Germany",
    country: "Germany",
    degreeLevel: "MASTER",
    fieldOfStudy: "Engineering",
    minimumGPA: 3.0,
    fundingAmount: 28000,
    currency: "EUR",
    deadline: new Date("2026-11-30T23:59:59Z"),
    eligibility:
      "Bachelor's degree completed within the last 6 years, with recognized language proficiency.",
    applicationURL: "https://www.daad.de",
    imageURL:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    organizerId: null,
    createdAt: new Date("2026-01-16T12:00:00Z"),
    updatedAt: new Date("2026-01-16T12:00:00Z"),
  },
  {
    id: 3,
    title: "Chevening Global Leadership Scholarships",
    description:
      "The UK government's international awards programme aimed at developing global leaders. Covers full tuition fees, monthly living stipend, and flights.",
    provider: "UK Foreign & Commonwealth Office",
    country: "United Kingdom",
    degreeLevel: "MASTER",
    fieldOfStudy: "Public Policy & Economics",
    minimumGPA: 3.3,
    fundingAmount: 38000,
    currency: "GBP",
    deadline: new Date("2026-11-15T23:59:59Z"),
    eligibility:
      "Undergraduate degree, at least two years of work experience, and a strong leadership vision.",
    applicationURL: "https://www.chevening.org",
    imageURL:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    organizerId: null,
    createdAt: new Date("2026-01-18T12:00:00Z"),
    updatedAt: new Date("2026-01-18T12:00:00Z"),
  },
  {
    id: 4,
    title: "Ethiopian AI Institute Research Fellowship",
    description:
      "Annual research grant and residency for promising Ethiopian computer scientists and engineers conducting research in NLP, Computer Vision, and Robotics.",
    provider: "Ethiopian Artificial Intelligence Institute",
    country: "Ethiopia",
    degreeLevel: "MASTER",
    fieldOfStudy: "Artificial Intelligence",
    minimumGPA: 3.2,
    fundingAmount: 350000,
    currency: "ETB",
    deadline: new Date("2026-12-31T23:59:59Z"),
    eligibility:
      "Ethiopian nationals with background in Computer Science, Electrical Engineering, or Mathematics.",
    applicationURL: "https://ai.gov.et",
    imageURL:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    organizerId: null,
    createdAt: new Date("2026-01-20T12:00:00Z"),
    updatedAt: new Date("2026-01-20T12:00:00Z"),
  },
  {
    id: 5,
    title: "Fulbright Foreign Student Program",
    description:
      "Enables graduate students, young professionals and artists from abroad to study and conduct research in the United States. Covers tuition, living, and airfare.",
    provider: "US Department of State",
    country: "United States",
    degreeLevel: "MASTER",
    fieldOfStudy: "All Fields",
    minimumGPA: 3.4,
    fundingAmount: 52000,
    currency: "USD",
    deadline: new Date("2026-12-05T23:59:59Z"),
    eligibility:
      "Completed Bachelor's degree with academic excellence and commitment to return home after study.",
    applicationURL: "https://foreign.fulbrightonline.org",
    imageURL:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    organizerId: null,
    createdAt: new Date("2026-01-22T12:00:00Z"),
    updatedAt: new Date("2026-01-22T12:00:00Z"),
  },
  {
    id: 6,
    title: "Google Women Techmakers Scholarship",
    description:
      "Providing financial assistance and community support to female students excelling in computer science, software engineering, and related technical fields.",
    provider: "Google",
    country: "Ethiopia",
    degreeLevel: "BACHELOR",
    fieldOfStudy: "Software Engineering",
    minimumGPA: 3.2,
    fundingAmount: 10000,
    currency: "USD",
    deadline: new Date("2026-12-20T23:59:59Z"),
    eligibility:
      "Identify as a woman currently enrolled in an undergraduate or graduate degree in Computer Science.",
    applicationURL: "https://www.womentechmakers.com",
    imageURL:
      "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    organizerId: null,
    createdAt: new Date("2026-01-25T12:00:00Z"),
    updatedAt: new Date("2026-01-25T12:00:00Z"),
  },
  {
    id: 7,
    title: "Erasmus Mundus Joint Master Degrees",
    description:
      "High-level integrated international study programmes, delivered by an international consortium of higher education institutions across Europe.",
    provider: "European Union",
    country: "France",
    degreeLevel: "MASTER",
    fieldOfStudy: "Data Science",
    minimumGPA: 3.5,
    fundingAmount: 49000,
    currency: "EUR",
    deadline: new Date("2027-01-15T23:59:59Z"),
    eligibility:
      "First higher education degree or demonstrated equivalent level of learning.",
    applicationURL: "https://ec.europa.eu/programmes/erasmus-plus",
    imageURL:
      "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    organizerId: null,
    createdAt: new Date("2026-01-28T12:00:00Z"),
    updatedAt: new Date("2026-01-28T12:00:00Z"),
  },
  {
    id: 8,
    title: "African Development Bank Japan-Africa Fellowship",
    description:
      "Full scholarships to post-graduate African students to undertake development-related studies in priority fields at prestigious universities.",
    provider: "African Development Bank",
    country: "Japan",
    degreeLevel: "MASTER",
    fieldOfStudy: "Agriculture & Sustainability",
    minimumGPA: 3.0,
    fundingAmount: 36000,
    currency: "USD",
    deadline: new Date("2027-01-25T23:59:59Z"),
    eligibility:
      "Citizen of an AfDB member country with relevant Bachelor's degree and strong academic record.",
    applicationURL: "https://www.afdb.org",
    imageURL:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
    isActive: true,
    organizerId: null,
    createdAt: new Date("2026-01-30T12:00:00Z"),
    updatedAt: new Date("2026-01-30T12:00:00Z"),
  },
];

const defaultApplications = [
  {
    id: 1,
    userId: 1,
    scholarshipId: 1,
    status: "PENDING",
    coverLetter:
      "I am deeply committed to applying technological innovation to improve education and healthcare in East Africa.",
    documentURL: "https://example.com/transcripts/abebe_transcripts.pdf",
    appliedAt: new Date("2026-01-25T14:30:00Z"),
    updatedAt: new Date("2026-01-25T14:30:00Z"),
  },
];

const defaultSavedScholarships = [
  {
    id: 1,
    userId: 1,
    scholarshipId: 4,
    createdAt: new Date("2026-01-26T16:00:00Z"),
  },
];

module.exports = {
  defaultUsers,
  defaultStudentProfiles,
  defaultOrganizerProfiles,
  defaultScholarships,
  defaultApplications,
  defaultSavedScholarships,
};
