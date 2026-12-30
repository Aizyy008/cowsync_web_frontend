// The server stores activity log lines in English (old rows cannot change), so both workspaces translate the
// known shapes here. Anything it does not recognise is shown exactly as stored.
// Shapes: personalized_profile/activity_signals.py, v1/auth_views.py, v1/common.py (admin actions), exports, imports.
import { tk } from "@/lib/i18n";

type Tr = (en: string, vars?: Record<string, string | number>) => string;

const FIXED: readonly string[] = [
  tk("Signed in"), tk("Signed in on the web"), tk("Signed out"), tk("Signed out on other devices"), tk("Sign-in failed"),
  tk("Sign-in failed: unknown username"),
  tk("Web sign-in refused: account blocked"), tk("Web sign-in refused: this role uses the mobile app"),
  tk("Password changed, other devices signed out"), tk("Password change refused: current password wrong"),
  tk("Password reset code requested"), tk("Password reset with an emailed code"), tk("Wrong password reset code"),
  tk("Farmer account created"), tk("Customer account created"), tk("Shop Owner account created"), tk("Admin account created"),
  tk("User account created"),
];

const ACTION: Record<string, string> = { created: tk("Added: {x}"), updated: tk("Changed: {x}"), deleted: tk("Removed: {x}") };

// Admin actions are written as "Block: Ali Khan" (the action, capitalised, then what it was done to).
const ADMIN: Record<string, string> = {
  Block: tk("Blocked: {x}"), Unblock: tk("Unblocked: {x}"), Invite: tk("Invited: {x}"), Delete: tk("Deleted: {x}"),
  Create: tk("Created: {x}"), Update: tk("Updated: {x}"), Publish: tk("Published: {x}"), Unpublish: tk("Hidden: {x}"),
  Reply: tk("Replied: {x}"), Solve: tk("Solved: {x}"), Reopen: tk("Reopened: {x}"), Export: tk("Exported: {x}"),
  "Reveal email": tk("Viewed email: {x}"), "Reveal phone": tk("Viewed phone: {x}"), "Pause site": tk("Paused the website: {x}"),
  "Resume site": tk("Resumed the website: {x}"),
  "Fit collar": tk("Fitted a collar: {x}"), "Remove collar": tk("Took off a collar: {x}"),
};

// One subject per record type, in the same words the server writes.
const SUBJECTS: [RegExp, (m: RegExpMatchArray, tr: Tr) => string][] = [
  [/^Farm “(.*)”$/, (m, tr) => tr("Farm “{name}”", { name: m[1] })],
  [/^Geofence “(.*)”$/, (m, tr) => tr("Fence “{name}”", { name: m[1] })],
  [/^Shop “(.*)”$/, (m, tr) => tr("Shop “{name}”", { name: m[1] })],
  [/^Product “(.*)”$/, (m, tr) => tr("Product “{name}”", { name: m[1] })],
  [/^Cow #(\d+) \((.*)\)$/, (m, tr) => tr("Cow #{n} ({breed})", { n: m[1], breed: tr(m[2]) })],
  [/^Collar #(\d+) on cow #(\d+)$/, (m, tr) => tr("Collar #{a} on cow #{b}", { a: m[1], b: m[2] })],
  [/^Collar (CS-COLLAR-\d+) on cow #(\d+)$/, (m, tr) => tr("Collar {a} on cow #{b}", { a: m[1], b: m[2] })],
  [/^Milk record for cow #(\d+)$/, (m, tr) => tr("Milk record for cow #{n}", { n: m[1] })],
  [/^Health record \((.*)\)$/, (m, tr) => tr("Health record ({name})", { name: tr(m[1]) })],
  [/^Subscription #(\d+)$/, (m, tr) => tr("Plan #{n}", { n: m[1] })],
  [/^Device #(\d+) \((.*)\)$/, (m, tr) => tr("Device #{n} ({kind})", { n: m[1], kind: tr(m[2]) })],
  [/^Discount #(\d+)$/, (m, tr) => tr("Discount #{n}", { n: m[1] })],
  [/^Order #(\d+)$/, (m, tr) => tr("Order #{n}", { n: m[1] })],
  [/^Payment for order #(\d+)$/, (m, tr) => tr("Payment for order #{n}", { n: m[1] })],
  [/^Rating ([\d.]+)\/5$/, (m, tr) => tr("Rating {n}/5", { n: m[1] })],
  [/^Feedback on shop #(\d+)$/, (m, tr) => tr("Feedback on shop #{n}", { n: m[1] })],
];

const subject = (s: string, tr: Tr) => {
  for (const [re, fn] of SUBJECTS) {
    const hit = s.match(re);
    if (hit) return fn(hit, tr);
  }
  return null;
};

const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

export function activityText(desc: string, tr: Tr, lang: string): string {
  const s = (desc || "").trim();
  if (!s || lang === "en") return s;
  if (FIXED.includes(s)) return tr(s);
  let m = s.match(/^Imported (\d+) milk records from CSV$/);
  if (m) return tr("Imported {n} milk records from CSV", { n: m[1] });
  m = s.match(/^Exported (.+) as ([A-Z]+)$/);
  if (m) return tr("Downloaded {name} as {format}", { name: tr(cap(m[1])), format: m[2] });
  m = s.match(/^Downloaded the ([A-Z]+) farm report for (.*)$/);
  if (m) return tr("Downloaded the {format} farm report for {farm}", { format: m[1], farm: m[2] });
  m = s.match(/^(.*) status: (.*) → (.*)$/);
  if (m) {
    const x = subject(m[1], tr);
    if (x) return tr("{x}: status {a} → {b}", { x, a: tr(m[2]), b: tr(m[3]) });
  }
  m = s.match(/^(.*) (created|updated|deleted)$/);
  if (m) {
    const x = subject(m[1], tr);
    if (x) return tr(ACTION[m[2]], { x });
  }
  m = s.match(/^([A-Z][a-z]+(?: [a-z]+)?): (.+)$/);
  if (m && ADMIN[m[1]]) return tr(ADMIN[m[1]], { x: m[2] });
  return s;
}
