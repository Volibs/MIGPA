export const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** Egyptian university week: Saturday to Thursday */
export const WEEK = [6, 0, 1, 2, 3, 4];

export const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Local Date for a YYYY-MM-DD day and HH:MM time. */
export function at(day: string, hhmm: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  const [h, mi] = hhmm.split(":").map(Number);
  return new Date(y, m - 1, d, h, mi);
}

export const clock = (d: Date) => {
  const h = d.getHours(), m = d.getMinutes();
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
export const hhmm12 = (t: string) => clock(at("2000-01-01", t));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fmtDate = (d: Date) => `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;

export function rel(ms: number, now = Date.now()) {
  const diff = ms - now, m = Math.round(diff / 6e4);
  if (diff < 0) return "Overdue";
  if (m < 60) return `in ${Math.max(1, m)} min`;
  if (m < 60 * 36) return `in ${Math.round(m / 60)} h`;
  return `in ${Math.round(m / 1440)} days`;
}

export function ago(ms: number | undefined, now = Date.now()) {
  if (!ms) return "never";
  const m = Math.round((now - ms) / 6e4);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
}

/** Saturday that starts the week containing `d` (Friday belongs to the week just ended). */
export function weekStart(d = new Date()) {
  const s = new Date(d); s.setHours(0, 0, 0, 0); s.setDate(s.getDate() - ((s.getDay() + 1) % 7));
  return s;
}
