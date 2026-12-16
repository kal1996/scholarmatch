const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
]);
const DOMAIN_REGEX =
  /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/i;

function getProviderDomainStatus(email, website) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const emailParts = normalizedEmail.split("@");
  if (!normalizedEmail || !website) {
    return { state: "incomplete", message: "Enter an official email and organization website." };
  }
  if (
    emailParts.length !== 2 ||
    !emailParts[0] ||
    !DOMAIN_REGEX.test(emailParts[1])
  ) {
    return { state: "invalid-email", message: "Enter a valid official organization email." };
  }

  const emailDomain = emailParts[1];
  if (FREE_EMAIL_DOMAINS.has(emailDomain)) {
    return {
      state: "free-email",
      message: "Use your organization's official email, not a free public email provider.",
    };
  }

  let websiteDomain = "";
  try {
    const url = new URL(/^https?:\/\//i.test(String(website).trim()) ? website : `https://${website}`);
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password) {
      websiteDomain = url.hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
    }
  } catch {
    websiteDomain = "";
  }

  if (!DOMAIN_REGEX.test(websiteDomain)) {
    return { state: "invalid-website", message: "Enter a valid organization website." };
  }

  const matches = emailDomain === websiteDomain;
  return matches
    ? { state: "matched", emailDomain, websiteDomain, message: "Email and website domains match." }
    : {
        state: "mismatch",
        emailDomain,
        websiteDomain,
        message: "Your official email domain must match the domain of your organization website.",
      };
}

export { getProviderDomainStatus };
