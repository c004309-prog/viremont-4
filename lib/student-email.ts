const SCHOOL_KEYWORDS = ["school", "college", "academy", "university"];

function getDomain(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const atIndex = normalizedEmail.lastIndexOf("@");

  if (atIndex === -1 || atIndex === normalizedEmail.length - 1) {
    return "";
  }

  return normalizedEmail.slice(atIndex + 1);
}

export function detectSchoolEmail(email: string) {
  const domain = getDomain(email);

  if (!domain) {
    return false;
  }

  if (domain.endsWith(".ac.uk") || domain.endsWith(".edu")) {
    return true;
  }

  return SCHOOL_KEYWORDS.some((keyword) => domain.includes(keyword));
}
