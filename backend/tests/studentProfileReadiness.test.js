const test = require("node:test");
const assert = require("node:assert/strict");
const {
  calculateProfileReadiness,
} = require("../src/utils/studentProfileReadiness");
const { checkScholarshipEligibility } = require("../src/utils/eligibility");
const {
  matchGpaInTranscript,
  validateTranscriptText,
} = require("../src/utils/transcriptVerification");

const readyProfile = {
  degreeLevel: "BACHELOR",
  fieldOfStudy: "Computer Science",
  gpa: 3.75,
  graduationYear: 2027,
  preferredCountries: ["Germany"],
  isCvValidated: true,
  isTranscriptValidated: true,
};

test("profile readiness reaches 100 only when all academic fields and both documents are verified", () => {
  assert.deepEqual(calculateProfileReadiness(readyProfile), {
    profileCompletion: 100,
    missingItems: [],
  });

  const incomplete = calculateProfileReadiness({
    ...readyProfile,
    isTranscriptValidated: false,
  });
  assert.equal(incomplete.profileCompletion, 86);
  assert.deepEqual(incomplete.missingItems, ["Readable academic transcript"]);
});

test("transcript validation checks academic terms and GPA matches the entered value", () => {
  const text = "Official Transcript - Course Grade and Credit by Semester, University Registrar GPA 3.75";
  const result = validateTranscriptText(text);

  assert.equal(result.isValid, true);
  assert.ok(result.keywordMatches.includes("transcript"));
  assert.equal(matchGpaInTranscript(text, 3.75), true);
  assert.equal(matchGpaInTranscript(text, 3.5), false);
});

test("unreadable or unrelated text does not validate as a transcript", () => {
  const result = validateTranscriptText("A short unreadable page");

  assert.equal(result.isValid, false);
  assert.equal(result.isReadable, false);
});

test("a readable non-matching GPA remains a transcript for provider review", () => {
  const profile = calculateProfileReadiness({
    ...readyProfile,
    gpaMatchedInTranscript: false,
  });
  assert.equal(profile.profileCompletion, 100);
});

test("application eligibility requires verified profile readiness but does not block a GPA mismatch", () => {
  const scholarship = { deadline: "2099-12-31T00:00:00.000Z" };
  const result = checkScholarshipEligibility(
    { ...readyProfile, gpaMatchedInTranscript: false },
    [],
    scholarship
  );
  assert.equal(result.eligible, true);

  const incomplete = checkScholarshipEligibility(
    { ...readyProfile, isTranscriptValidated: false },
    [],
    scholarship
  );
  assert.equal(incomplete.eligible, false);
  assert.equal(incomplete.failures[0].code, "PROFILE_READINESS");
});
