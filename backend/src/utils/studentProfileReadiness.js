const PROFILE_REQUIREMENTS = [
  ["degreeLevel", "Degree level"],
  ["fieldOfStudy", "Field of study"],
  ["gpa", "GPA"],
  ["graduationYear", "Graduation year"],
  ["preferredCountries", "Preferred country"],
];

function calculateProfileReadiness(profile = {}) {
  const missingItems = PROFILE_REQUIREMENTS
    .filter(([key]) => {
      if (key === "gpa") {
        const gpa = Number(profile.gpa);
        return profile.gpa === null || profile.gpa === undefined ||
          !Number.isFinite(gpa) || gpa < 0 || gpa > 4;
      }
      if (key === "preferredCountries") {
        return !Array.isArray(profile.preferredCountries) ||
          !profile.preferredCountries.some((country) => String(country).trim());
      }
      if (key === "graduationYear") {
        const year = Number(profile.graduationYear);
        return !Number.isInteger(year) || year < 1900 || year > 2150;
      }
      return profile[key] === null || profile[key] === undefined || String(profile[key]).trim() === "";
    })
    .map(([, label]) => label);

  if (!profile.isCvValidated) missingItems.push("Validated CV / Resume");
  if (!profile.isTranscriptValidated) missingItems.push("Readable academic transcript");

  const totalRequirements = PROFILE_REQUIREMENTS.length + 2;
  const completedRequirements = totalRequirements - missingItems.length;

  return {
    profileCompletion: Math.round((completedRequirements / totalRequirements) * 100),
    missingItems,
  };
}

module.exports = { calculateProfileReadiness };
