const assert = require("node:assert/strict");
const test = require("node:test");
const { verifyProviderLicenseText } = require("../src/utils/providerLicenseVerification");

test("matches organization name or normalized license number in readable document text", () => {
  assert.deepEqual(
    verifyProviderLicenseText(
      "Business registration issued to Example Foundation, License ID LIC-2026-09.",
      "Example Foundation",
      "LIC-2026-09"
    ),
    { docMatchesOrgName: true }
  );
  assert.deepEqual(
    verifyProviderLicenseText("License ID LIC202609.", "Unrelated Foundation", "LIC-2026-09"),
    { docMatchesOrgName: true }
  );
});

test("rejects documents without extractable text", () => {
  assert.throws(
    () => verifyProviderLicenseText(" \n\t ", "Example Foundation", "LIC-1"),
    /no readable text/i
  );
});
