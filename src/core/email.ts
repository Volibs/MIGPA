const DOMAIN = "miuegypt.edu.eg";

/** name2501857@miuegypt.edu.eg → { name: "Name", id: "2501857" }. Returns null for non-MIU emails. */
export function parseSchoolEmail(email: string) {
  email = email.trim().toLowerCase();
  if (!email.endsWith("@" + DOMAIN)) return null;
  const local = email.split("@")[0], m = local.match(/^([a-z._-]+?)(\d{5,})$/);
  return { email, id: m ? m[2] : "", name: (m ? m[1] : local).replace(/[._-]+/g, " ").replace(/\b\w/g, ch => ch.toUpperCase()) };
}

export const SCHOOL_DOMAIN = DOMAIN;
