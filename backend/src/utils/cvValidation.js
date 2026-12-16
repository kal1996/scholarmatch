const MINIMUM_WORD_COUNT = 80;
const ACADEMIC_KEYWORDS = [
  "education",
  "gpa",
  "cgpa",
  "degree",
  "skills",
  "experience",
  "university",
];

function validateCvContent(text, { minimumWordCount = MINIMUM_WORD_COUNT } = {}) {
  const normalizedText = String(text || "").replace(/\s+/g, " ").trim();
  const wordCount = normalizedText ? normalizedText.split(" ").length : 0;
  const emailFound = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(normalizedText);
  const phoneFound = (normalizedText.match(/\+?\d[\d\s().-]{6,}\d/g) || []).some((phone) => {
    const digitCount = phone.replace(/\D/g, "").length;
    return digitCount >= 9 && digitCount <= 15;
  });
  const contactFound = emailFound || phoneFound;
  const keywordMatches = ACADEMIC_KEYWORDS.filter((keyword) =>
    new RegExp(`\\b${keyword}\\b`, "i").test(normalizedText)
  );
  const reasons = [];

  if (!contactFound) reasons.push("Add a valid contact email address or phone number.");
  if (keywordMatches.length < 2) {
    reasons.push("Include at least two academic or resume sections, such as Education, GPA, Skills, or University.");
  }
  if (wordCount < minimumWordCount) {
    reasons.push(`The CV must contain at least ${minimumWordCount} words (currently ${wordCount}).`);
  }

  return {
    isValid: reasons.length === 0,
    wordCount,
    emailFound,
    phoneFound,
    contactFound,
    keywordMatches,
    reasons,
  };
}

function matchGpaInCv(text, gpa) {
  if (gpa === null || gpa === undefined || gpa === "") return false;
  const expectedGpa = Number(gpa);
  if (!Number.isFinite(expectedGpa)) return false;

  const numericValues = [...String(text || "").matchAll(/(?:^|[^\d.])(\d{1,2}(?:\.\d{1,3})?)(?![\d.])/g)];
  return numericValues.some((match) => Number(match[1]) === expectedGpa);
}

module.exports = {
  MINIMUM_WORD_COUNT,
  validateCvContent,
  matchGpaInCv,
};
