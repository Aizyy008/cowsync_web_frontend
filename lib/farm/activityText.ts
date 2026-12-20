/** Moved to lib/console/activityText.ts (the admin activity log uses it too). Kept so existing imports keep working. */
export { activityText } from "@/lib/console/activityText";

// Old version, before it moved:
// // The server stores activity log lines in English (old rows cannot change), so the farmer workspace
// // translates the known shapes here. Anything it does not recognise is shown exactly as stored.
// import { tk } from "@/lib/i18n";
//
// type Tr = (en: string, vars?: Record<string, string | number>) => string;
//
// const FIXED: readonly string[] = [
//   tk("Signed in"), tk("Signed in on the web"), tk("Signed out"), tk("Signed out on other devices"), tk("Sign-in failed"),
//   tk("Web sign-in refused: account blocked"), tk("Web sign-in refused: this role uses the mobile app"),
//   tk("Password changed, other devices signed out"), tk("Password change refused: current password wrong"),
//   tk("Password reset code requested"), tk("Password reset with an emailed code"), tk("Wrong password reset code"),
//   tk("Farmer account created"),
// ];
//
// const ACTION: Record<string, string> = { created: tk("Added: {x}"), updated: tk("Changed: {x}"), deleted: tk("Removed: {x}") };
//
// // One subject per record type, in the same words the server writes (personalized_profile/activity_signals.py).
// const SUBJECTS: [RegExp, (m: RegExpMatchArray, tr: Tr) => string][] = [
//   [/^Farm “(.*)”$/, (m, tr) => tr("Farm “{name}”", { name: m[1] })],
//   [/^Geofence “(.*)”$/, (m, tr) => tr("Fence “{name}”", { name: m[1] })],
//   [/^Cow #(\d+) \((.*)\)$/, (m, tr) => tr("Cow #{n} ({breed})", { n: m[1], breed: tr(m[2]) })],
//   [/^Collar #(\d+) on cow #(\d+)$/, (m, tr) => tr("Collar #{a} on cow #{b}", { a: m[1], b: m[2] })],
//   [/^Milk record for cow #(\d+)$/, (m, tr) => tr("Milk record for cow #{n}", { n: m[1] })],
//   [/^Health record \((.*)\)$/, (m, tr) => tr("Health record ({name})", { name: tr(m[1]) })],
//   [/^Subscription #(\d+)$/, (m, tr) => tr("Plan #{n}", { n: m[1] })],
//   [/^Device #(\d+) \((.*)\)$/, (m, tr) => tr("Device #{n} ({kind})", { n: m[1], kind: tr(m[2]) })],
// ];
//
// const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
//
// export function activityText(desc: string, tr: Tr, lang: string): string {
//   const s = (desc || "").trim();
//   if (!s || lang === "en") return s;
//   if (FIXED.includes(s)) return tr(s);
//   let m = s.match(/^Imported (\d+) milk records from CSV$/);
//   if (m) return tr("Imported {n} milk records from CSV", { n: m[1] });
//   m = s.match(/^Exported (.+) as ([A-Z]+)$/);
//   if (m) return tr("Downloaded {name} as {format}", { name: tr(cap(m[1])), format: m[2] });
//   m = s.match(/^Downloaded the ([A-Z]+) farm report for (.*)$/);
//   if (m) return tr("Downloaded the {format} farm report for {farm}", { format: m[1], farm: m[2] });
//   m = s.match(/^(.*) (created|updated|deleted)$/);
//   if (m) {
//     for (const [re, fn] of SUBJECTS) {
//       const hit = m[1].match(re);
//       if (hit) return tr(ACTION[m[2]], { x: fn(hit, tr) });
//     }
//   }
//   return s;
// }
