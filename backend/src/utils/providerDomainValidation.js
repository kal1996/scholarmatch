const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
]);
const TRUSTED_DOMAIN_SUFFIXES = [".edu.et", ".edu", ".ac.uk", ".org", ".gov"];

function isValidDomain(domain) {
  const normalizedDomain = String(domain || "");
  const labels = normalizedDomain.split(".");
  const topLevelDomain = labels[labels.length - 1] || "";
  return (
    normalizedDomain.length <= 253 &&
    labels.length >= 2 &&
    /^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/i.test(topLevelDomain) &&
    labels.slice(0, -1).every((label) =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)
    )
  );
}

function normalizeWebsiteHost(website) {
  const value = String(website || "").trim();
  if (!value) return null;

  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
      return null;
    }
    const hostname = url.hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
    return isValidDomain(hostname) ? hostname : null;
  } catch {
    return null;
  }
}

function domainsMatch(emailDomain, websiteDomain) {
  return emailDomain === websiteDomain;
}

function isTrustedDomain(domain) {
  return TRUSTED_DOMAIN_SUFFIXES.some((suffix) => domain.endsWith(suffix));
}

function validateProviderDomain(email, website) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const emailParts = normalizedEmail.split("@");
  if (
    emailParts.length !== 2 ||
    !emailParts[0] ||
    !isValidDomain(emailParts[1])
  ) {
    return {
      valid: false,
      field: "officialEmail",
      message: "Enter a valid official organization email address.",
    };
  }

  const emailDomain = emailParts[1];
  if (FREE_EMAIL_DOMAINS.has(emailDomain)) {
    return {
      valid: false,
      field: "officialEmail",
      message: "Use your organization's official email, not a free public email provider.",
    };
  }

  const websiteDomain = normalizeWebsiteHost(website);
  if (!websiteDomain) {
    return {
      valid: false,
      field: "website",
      message: "Enter a valid organization website using HTTP or HTTPS.",
    };
  }

  if (!domainsMatch(emailDomain, websiteDomain)) {
    return {
      valid: false,
      field: "officialEmail",
      message: "Your official email domain must match the domain of your organization website.",
    };
  }

  return {
    valid: true,
    emailDomain,
    websiteDomain,
    isTrustedDomain: isTrustedDomain(emailDomain),
  };
}

module.exports = {
  isTrustedDomain,
  validateProviderDomain,
};
