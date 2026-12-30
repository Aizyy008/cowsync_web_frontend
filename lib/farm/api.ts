"use client";
/**
 * Farmer workspace client. Calls go through the same proxy as the admin console (/api/v1/farm/...), and
 * Django scopes every query to the signed-in farmer: another farmer's id answers 404.
 */
export { api, download, signOut, synced, ConsoleError, type Page } from "@/lib/console/api";

export type FarmRef = { id: number; name: string; location: string; cows: number };
export type Plan = { name: string; status: string; collars_bought: number; since: string | null };

export type FarmContext = {
  user: { first_name: string; name: string; username: string };
  farms: FarmRef[];
  cows: number;
  collars_in_use: number;
  plan: Plan | null;
  open_findings: number;
  unread_alerts: number;
  collar_data: boolean;
  photo_checks: boolean;
};

export type AlertKind = "fence" | "vitals" | "offline" | "disease" | "milk";
export type Alert = {
  id: number;
  kind: AlertKind;
  severity: "low" | "moderate" | "high";
  title: string;
  body: string;
  cow_id: number | null;
  farm_id: number | null;
  data: Record<string, unknown>;
  created_at: string | null;
  updated_at: string | null;
  read: boolean;
  resolved_at: string | null;
};
export type AlertPage = { results: Alert[]; count: number; page: number; pages: number; unread: number };

export type CollarState = "online" | "offline" | "never" | "none";
export type Collar = { state: CollarState; device_id?: number; name?: string; serial?: string; last_seen?: string | null };
/** One of the farmer's own collars (GET farm/collars/mine/) and the cow it is on. */
export type MyCollar = { id: number; serial: string; state: CollarState; last_seen: string | null; fitted_at: string | null; cow: { id: number; tag: string; label: string; farm: string } | null };
export type MyCollars = { results: MyCollar[]; free: number; total: number };

export type Cow = {
  id: number;
  tag: string;
  name: string;
  label: string;
  breed: string;
  age: number;
  weight: number;
  entry_date: string | null;
  health: "healthy" | "unhealthy";
  health_text: string;
  farm: { id: number; name: string };
  image_url: string | null;
  collar: Collar;
  milk_per_day: number | null;
};
export type Lactation = { start: string; a: number; b: number; c: number; peak_day: number; expected_305: number; days_recorded: number; day_now: number };
export type CowDetail = Cow & {
  milk_90d: { date: string; litres: number }[];
  lactation: Lactation | null;
  findings: { id: number; disease: string; severity: string; status: string; detected_at: string | null }[];
  alerts: Alert[];
};
export type CowPage = { results: Cow[]; count: number; page: number; pages: number; counts: { all: number; healthy: number; unhealthy: number } };

export type Unit = "litres" | "kg" | "gallons" | "cups" | "ounces";
export const UNITS: { value: Unit; label: string; short: string }[] = [
  { value: "litres", label: "Litres", short: "L" },
  { value: "kg", label: "Kilograms", short: "kg" },
  { value: "gallons", label: "Gallons", short: "gal" },
  { value: "cups", label: "Cups", short: "cups" },
  { value: "ounces", label: "Ounces", short: "oz" },
];
export type Session = "morning" | "evening";
export type Milk = {
  id: number;
  cow: { id: number; tag: string; name: string; breed: string };
  farm: { id: number };
  date: string | null;
  time: string | null;
  collected_at: string | null;
  session: Session | null;
  amount: number;
  unit: Unit;
  unit_text: string;
  litres: number;
  source: "web" | "app" | "csv" | null;
  logged_by: string | null;
};
export type MilkSummary = {
  today_litres: number;
  cows_logged_today: number;
  cows: number;
  avg7: number;
  avg7_change_pct: number | null;
  top: { cow: Cow } | null;
  below_usual: { cow_id: number; tag: string; label: string; data: { day?: string; litres?: number; average?: number } }[];
};
export type ImportPreview = {
  rows: number;
  valid: number;
  invalid: number;
  errors: { line: number; field: string; message: string }[];
  sample: { line: number; cow: string; date: string; session: Session; amount: number; unit: string }[];
};

export type Farm = { id: number; name: string; location: string; image_url: string | null; created_at: string | null; cows: number; milk_this_month: number; fences: number };

export type Dashboard = {
  today: string;
  farms: number;
  cows: number;
  cows_added_this_month: number;
  milk_this_month: number;
  milk_last_month: number;
  milk_change_pct: number | null;
  healthy: number;
  unhealthy: number;
  monthly: { month: string; litres: number; new_cows: number }[];
  collars: { assigned: number; online: number; offline: number; never: number; offline_cows: string[]; data: boolean };
  today_log: Milk[];
  today_litres: number;
  attention: Alert[];
  open_findings: number;
};

/** "1 cow", "3 cows". */
export const plural = (n: number, one: string, many = one + "s") => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
export const litresText = (n: number | null | undefined) => (n == null ? "–" : `${(Math.round(n * 10) / 10).toLocaleString("en-US")} L`);
/** Where an alert leads: the cow's detail when it names a cow, else the page for its kind. */
export const alertHref = (a: Alert) => {
  // A fence alert opens the map, where the cow and the line it crossed are both visible.
  if (a.kind === "fence") return "/farm/geofence";
  if (a.cow_id) return `/farm/cows?open=${a.cow_id}`;
  if (a.kind === "milk") return "/farm/milk";
  // if (a.kind === "fence") return "/Geofencing"; // old page until the geofence map moves to /farm
  return "/farm/cows";
};
export const ALERT_ICON: Record<AlertKind, string> = { fence: "fence", vitals: "thermo", offline: "wifioff", disease: "steth", milk: "milk" };
export const ALERT_TONE: Record<AlertKind, string> = { fence: "tone-land", vitals: "tone-health", offline: "tone-neutral", disease: "tone-alert", milk: "tone-herd" };

// ---------- fences ----------
export type FenceKind = "keep_in" | "keep_out";
export type Fence = {
  id: number;
  farm: { id: number; name: string };
  name: string;
  kind: FenceKind;
  shape: "polygon" | "circle";
  polygon: { lat: number; lng: number }[] | null;
  centre: { lat: number; lng: number };
  area: number;
  perimeter: number;
  created_at: string | null;
  updated_at: string | null;
  cows_inside: number | null;
};
export type CowFix = { cow: { id: number; tag: string; label: string }; farm_id: number; lat: number; lng: number; recorded_at: string; age_min: number; stale: boolean };
export type Breach = {
  id: number;
  cow: { id: number | null; tag: string; label: string };
  title: string;
  body: string;
  severity: "low" | "moderate" | "high";
  fence_id: number | null;
  kind: FenceKind;
  metres: number | null;
  since: string;
  minutes_outside: number;
};
export type FenceList = { results: Fence[]; positions: CowFix[]; breaches: Breach[]; margin: number; collar_data: boolean };
export type FenceDetail = {
  fence: Fence;
  history: {
    days: number;
    breaches: number;
    cows: number;
    open: number;
    median_minutes_to_return: number | null;
    recent: { id: number; cow: { id: number | null; tag: string; label: string }; start: string; end: string | null; minutes: number; metres: number | null; open: boolean }[];
  };
};
// export const minutesText = (m: number) => (m < 60 ? ... (printed "null min" when the value was missing)
export const minutesText = (m: number | null | undefined) => (m == null || !Number.isFinite(m) ? "a while" : m < 60 ? `${m} min` : m < 48 * 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}`.trim() : `${Math.floor(m / 1440)} days`);
