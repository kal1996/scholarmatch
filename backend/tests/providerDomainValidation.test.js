const assert = require("node:assert/strict");
const test = require("node:test");
const { validateProviderDomain } = require("../src/utils/providerDomainValidation");

test("rejects official email addresses from public email providers", () => {
  const result = validateProviderDomain("staff@gmail.com", "https://example.org");

  assert.equal(result.valid, false);
  assert.equal(result.field, "officialEmail");
  assert.match(result.message, /official email/i);
});

test("accepts matching organization domains, including www website hosts", () => {
  const result = validateProviderDomain("admissions@uog.edu.et", "https://www.uog.edu.et/about");

  assert.deepEqual(result, {
    valid: true,
    emailDomain: "uog.edu.et",
    websiteDomain: "uog.edu.et",
    isTrustedDomain: true,
  });
});

test("rejects unrelated and lookalike website domains", () => {
  for (const website of [
    "https://example.org",
    "https://uog.edu.et.attacker.com",
    "https://org",
  ]) {
    const result = validateProviderDomain("staff@uog.edu.et", website);
    assert.equal(result.valid, false);
    assert.ok(["officialEmail", "website"].includes(result.field));
  }
});

test("does not treat a public parent suffix as the organization's matching domain", () => {
  const result = validateProviderDomain("staff@edu.et", "https://uog.edu.et");

  assert.equal(result.valid, false);
  assert.equal(result.field, "officialEmail");
});
