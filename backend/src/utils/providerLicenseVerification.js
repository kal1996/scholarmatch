const { PDFParse } = require("pdf-parse");

async function extractProviderLicenseText(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.subarray(0, 5).toString() !== "%PDF-") {
    throw new Error("The uploaded file is not a valid PDF.");
  }

  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return String(result.text || "");
  } finally {
    await parser.destroy();
  }
}

function verifyProviderLicenseText(text, orgName, licenseNumber) {
  const normalizedText = String(text || "").replace(/\s+/g, " ").trim();
  if (!normalizedText) {
    throw new Error("The PDF contains no readable text.");
  }

  const normalizedOrgName = String(orgName || "").replace(/\s+/g, " ").trim().toLowerCase();
  const normalizedLicenseNumber = String(licenseNumber || "")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();
  const compactText = normalizedText.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
  const docMatchesOrgName =
    Boolean(normalizedOrgName && normalizedText.toLowerCase().includes(normalizedOrgName)) ||
    Boolean(normalizedLicenseNumber && compactText.includes(normalizedLicenseNumber));

  return { docMatchesOrgName };
}

module.exports = {
  extractProviderLicenseText,
  verifyProviderLicenseText,
};
