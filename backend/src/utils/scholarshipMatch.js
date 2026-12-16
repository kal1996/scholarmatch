function calculateScholarshipMatch(profile = {}, scholarship = {}) {
  profile = profile || {};
  scholarship = scholarship || {};
  const gpaProvided = profile.gpa !== null && profile.gpa !== undefined;
  if (
    scholarship.minimumGPA !== null &&
    scholarship.minimumGPA !== undefined &&
    gpaProvided &&
    profile.gpa < scholarship.minimumGPA
  ) {
    return { eligible: false, score: 0, reasons: ["Below minimum GPA requirement"] };
  }

  const targetCountryText = String(
    profile.targetCountry || profile.destinationPreference || profile.country || ""
  )
    .trim()
    .toLowerCase();
  const studentField = String(profile.fieldOfStudy || profile.major || "").toLowerCase();
  const scholarshipField = String(scholarship.fieldOfStudy || "").toLowerCase();
  let score = 20;
  let gpaMatched = false;
  let majorMatched = false;
  const reasons = [];

  if (
    scholarship.minimumGPA === null ||
    scholarship.minimumGPA === undefined ||
    !gpaProvided ||
    profile.gpa >= scholarship.minimumGPA
  ) {
    score += 28;
    gpaMatched = gpaProvided;
  }

  if (!scholarship.degreeLevel || !profile.degreeLevel) {
    score += 12;
  } else if (scholarship.degreeLevel === profile.degreeLevel) {
    score += 22;
    reasons.push("Degree level matches");
  }

  if (!scholarshipField || !studentField) {
    score += 10;
  } else if (
    scholarshipField.includes(studentField) ||
    studentField.includes(scholarshipField) ||
    studentField
      .split(/[\s,&/]+/)
      .filter((word) => word.length > 3)
      .some((word) => scholarshipField.includes(word))
  ) {
    score += 22;
    majorMatched = true;
  }

  if (gpaMatched && majorMatched) {
    reasons.unshift("Matches your GPA & Major");
  } else {
    if (majorMatched) reasons.unshift("Matches your Major");
    if (gpaMatched) reasons.push("Meets GPA requirement");
  }

  const scholarshipCountry = String(scholarship.country || "").trim().toLowerCase();
  if (!scholarshipCountry || scholarshipCountry.includes("global") || !targetCountryText) {
    score += 6;
  } else if (
    targetCountryText.includes(scholarshipCountry) ||
    scholarshipCountry.includes(targetCountryText) ||
    targetCountryText.includes("worldwide") ||
    targetCountryText.includes("any")
  ) {
    score += 12;
    reasons.push("Matches target country");
  }

  const need = String(profile.financialNeed || "").toUpperCase();
  if (["FULL_NEED", "FULL", "HIGH"].includes(need)) {
    if ((scholarship.fundingAmount || 0) >= 25000 || !scholarship.fundingAmount) {
      score += 6;
      reasons.push("Strong financial need coverage");
    }
  } else if (["PARTIAL_NEED", "PARTIAL", "MEDIUM"].includes(need)) {
    if ((scholarship.fundingAmount || 0) >= 10000) {
      score += 4;
      reasons.push("Supports financial need");
    }
  }

  if (reasons.length === 0) reasons.push("General student eligibility");
  return { eligible: true, score: Math.min(score, 100), reasons };
}

module.exports = { calculateScholarshipMatch };
