const test = require("node:test");
const assert = require("node:assert/strict");
const {
  MINIMUM_WORD_COUNT,
  matchGpaInCv,
  validateCvContent,
} = require("../src/utils/cvValidation");
const { calculateScholarshipMatch } = require("../src/utils/scholarshipMatch");

function makeCv(words) {
  const sections = [
    "Education",
    "GPA",
    "Skills",
    "University",
    "Research",
    "Projects",
    "Leadership",
    "Experience",
  ];
  return [
    "student@example.edu",
    ...Array.from({ length: words - 1 }, (_value, index) => sections[index % sections.length]),
  ].join(" ");
}

test("validates a CV with contact details, distinct sections, and sufficient length", () => {
  const result = validateCvContent(makeCv(MINIMUM_WORD_COUNT));

  assert.equal(result.isValid, true);
  assert.equal(result.wordCount, MINIMUM_WORD_COUNT);
  assert.equal(result.emailFound, true);
  assert.ok(result.keywordMatches.length >= 2);
});

test("reports each missing automated CV requirement", () => {
  const result = validateCvContent("A short file without a contact address.");

  assert.equal(result.isValid, false);
  assert.equal(result.emailFound, false);
  assert.equal(result.keywordMatches.length, 0);
  assert.equal(result.reasons.length, 3);
});

test("requires two different academic or resume keywords", () => {
  const repeatedKeyword = Array.from({ length: MINIMUM_WORD_COUNT }, () => "Education").join(" ");
  const result = validateCvContent(`student@example.edu ${repeatedKeyword}`);

  assert.equal(result.isValid, false);
  assert.deepEqual(result.keywordMatches, ["education"]);
  assert.ok(result.reasons.some((reason) => reason.includes("at least two")));
});

test("accepts a CV phone number as contact information", () => {
  const text = [
    "+251 911 234 567",
    ...Array.from({ length: MINIMUM_WORD_COUNT - 1 }, () => "Education University"),
  ].join(" ");
  const result = validateCvContent(text);

  assert.equal(result.isValid, true);
  assert.equal(result.emailFound, false);
  assert.equal(result.phoneFound, true);
});

test("supports contact and section validation without imposing a word-count threshold", () => {
  const result = validateCvContent("student@example.edu Education Skills", {
    minimumWordCount: 0,
  });

  assert.equal(result.isValid, true);
  assert.equal(result.wordCount, 3);
});

test("matches GPA as a complete numeric value, including equivalent trailing zeroes", () => {
  assert.equal(matchGpaInCv("Cumulative GPA: 3.70 / 4.00", 3.7), true);
  assert.equal(matchGpaInCv("Cumulative GPA: 3.75 / 4.00", 3.7), false);
  assert.equal(matchGpaInCv("My phone ends in 3.7", 3.7), true);
  assert.equal(matchGpaInCv("No GPA listed", 3.7), false);
});

test("reuses recommendation scoring and excludes applicants below the GPA cutoff", () => {
  const scholarship = {
    minimumGPA: 3.5,
    degreeLevel: "BACHELOR",
    fieldOfStudy: "Computer Science",
    country: "Canada",
    fundingAmount: 15000,
  };
  const profile = {
    gpa: 3.8,
    degreeLevel: "BACHELOR",
    fieldOfStudy: "Computer Science",
    targetCountry: "Canada",
    financialNeed: "PARTIAL_NEED",
  };

  assert.equal(calculateScholarshipMatch(profile, scholarship).score, 100);
  assert.deepEqual(calculateScholarshipMatch({ gpa: 3.2 }, scholarship), {
    eligible: false,
    score: 0,
    reasons: ["Below minimum GPA requirement"],
  });
});
