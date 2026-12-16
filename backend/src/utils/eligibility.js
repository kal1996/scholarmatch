const { calculateProfileReadiness } = require("./studentProfileReadiness");

const MANDATORY_DOCUMENT_TYPES = [
  "ACADEMIC_TRANSCRIPT",
  "CURRICULUM_VITAE",
];

function isProfileComplete(profile) {
  return Boolean(
    profile &&
      profile.gpa !== null &&
      profile.gpa !== undefined &&
      profile.degreeLevel &&
      profile.major &&
      (profile.targetCountry || profile.destinationPreference || profile.country)
  );
}

function getMissingProfileFields(profile) {
  const missing = [];
  if (!profile?.gpa && profile?.gpa !== 0) missing.push("GPA");
  if (!profile?.degreeLevel) missing.push("Degree level");
  if (!profile?.major) missing.push("Field of study / major");
  if (!(profile?.targetCountry || profile?.destinationPreference || profile?.country)) {
    missing.push("Country");
  }
  return missing;
}

function getMissingMandatoryDocuments(documents) {
  const activeStatuses = new Set(["UPLOADED", "PENDING_VERIFICATION", "VERIFIED"]);
  return MANDATORY_DOCUMENT_TYPES.filter((type) =>
    !documents.some(
      (doc) =>
        doc.documentType === type &&
        activeStatuses.has(doc.status) &&
        doc.fileUrl
    )
  );
}

function documentLabel(type) {
  return {
    ACADEMIC_TRANSCRIPT: "Academic Transcript",
    IDENTITY_DOCUMENT: "ID / Passport",
    CURRICULUM_VITAE: "CV / Resume",
  }[type] || type;
}

function checkScholarshipEligibility(profile, documents, scholarship) {
  const failures = [];

  const readiness = calculateProfileReadiness(profile || {});
  if (readiness.profileCompletion < 100) {
    failures.push({
      code: "PROFILE_READINESS",
      message: `Your profile is ${readiness.profileCompletion}% ready. Complete: ${readiness.missingItems.join(", ")}.`,
    });
  }

  if (profile?.gpa !== null && profile?.gpa !== undefined &&
      scholarship.minimumGPA !== null && scholarship.minimumGPA !== undefined &&
      Number(profile.gpa) < Number(scholarship.minimumGPA)) {
    failures.push({
      code: "GPA",
      message: `Your GPA (${Number(profile.gpa).toFixed(2)}) is below the required minimum (${Number(scholarship.minimumGPA).toFixed(2)}).`,
    });
  }

  if (scholarship.degreeLevel && profile?.degreeLevel &&
      String(scholarship.degreeLevel).toUpperCase() !== String(profile.degreeLevel).toUpperCase()) {
    failures.push({
      code: "DEGREE",
      message: `This scholarship is open to ${scholarship.degreeLevel} applicants, but your degree level is ${profile.degreeLevel}.`,
    });
  }

  const scholarshipCountry = String(scholarship.country || "").trim();
  const preferredCountries = Array.isArray(profile?.preferredCountries)
    ? profile.preferredCountries
    : [];
  const studentCountry =
    profile?.targetCountry ||
    profile?.destinationPreference ||
    profile?.country ||
    "";
  const countryMatches = preferredCountries.length
    ? preferredCountries.some((country) =>
        /global|international|worldwide|any/i.test(country) ||
        String(country).toLowerCase() === scholarshipCountry.toLowerCase()
      )
    : /worldwide|any|global/i.test(studentCountry) ||
      String(studentCountry).toLowerCase() === scholarshipCountry.toLowerCase();
  if (
    scholarshipCountry &&
    !/global|international|worldwide|any/i.test(scholarshipCountry) &&
    !countryMatches
  ) {
    const selectedCountries = preferredCountries.length
      ? preferredCountries.join(", ")
      : studentCountry;
    if (selectedCountries) {
      failures.push({
        code: "COUNTRY",
        message: `This scholarship is for applicants in ${scholarshipCountry}; your preferred country is ${selectedCountries}.`,
      });
    }
  }

  if (new Date(scholarship.deadline).getTime() < Date.now()) {
    failures.push({
      code: "DEADLINE",
      message: "The application deadline has passed.",
    });
  }

  return {
    eligible: failures.length === 0,
    failures,
  };
}

module.exports = {
  MANDATORY_DOCUMENT_TYPES,
  isProfileComplete,
  getMissingProfileFields,
  getMissingMandatoryDocuments,
  documentLabel,
  checkScholarshipEligibility,
};
