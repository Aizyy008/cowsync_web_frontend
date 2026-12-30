"use client";
/** Admin console types. The client itself lives in lib/console/api (shared with the farmer workspace). */
export * from "@/lib/console/api";
import type { MonthValue } from "@/lib/console/api";

// ---------- shared types ----------

export type Me = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  email_masked: string;
  contact_no: string;
  role: string;
  image_url: string | null;
  date_joined: string | null;
};

export type Owner = { id: number; name: string; username: string };

export type UserRow = {
  id: number;
  username: string;
  full_name: string;
  first_name: string;
  last_name: string;
  role: "Farmer" | "Shop Owner" | "Customer" | "Admin";
  email_masked: string;
  phone_masked: string;
  place_name: string;
  image_url: string | null;
  date_joined: string | null;
  last_login: string | null;
  is_blocked: boolean;
  block_reason: string;
  is_self: boolean;
};

export type UserDetail = UserRow & {
  place_location: string;
  farms: { id: number; name: string; location: string; cows: number }[];
  shops: { id: number; name: string; status: string; products: number }[];
  subscriptions: { plan: string; duration: string; devices: number; status: string }[];
  orders: number | null;
  blocked_by: string;
  blocked_at: string | null;
};

export type Farm = { id: number; name: string; location: string; image_url: string | null; created_at: string | null; cows: number | null; owner: Owner; impact?: { cows: number } };
export type Shop = { id: number; name: string; location: string; status: "Open" | "Closed"; image_url: string | null; created_at: string | null; products: number; owner: Owner; impact?: { products: number; orders: number } };
export type Disease = { id: number; code: string; name: string };
export type Medicine = { id: number; name: string; composition: string; instructions: string; benefits: string; description: string; image_url: string | null; disease: Disease | null };
export type Vet = { id: number; first_name: string; last_name: string; name: string; email: string; phone: string; clinic: string; speciality: string; address: string; fee: number; hours: string; image_url: string | null; about?: string; latitude?: number | null; longitude?: number | null };
export type Device = { id: number; name: string; measures: string; price: number; plans: number };
/** One physical collar (GET admin/collars/). A Device above is the product a plan sells. */
export type CollarUnit = {
  id: number;
  serial: string;
  state: "none" | "never" | "online" | "offline";
  last_seen: string | null;
  fitted_at: string | null;
  cow: { id: number; tag: string; label: string; farm: string } | null;
  owner: Owner | null;
};
/** A cow the collar's farmer has, and the collar she wears now. */
export type CollarCow = { id: number; tag: string; label: string; farm: string; collar: string | null };
export type Plan = {
  id: number;
  plan: "BP" | "SP" | "GP" | "PP";
  plan_name: string;
  price: number;
  duration: "M" | "Y";
  duration_name: string;
  status: "A" | "I" | "R";
  status_name: string;
  device: { id: number; name: string; price: number };
  subscribers: number;
  devices_sold: number;
};
export type Blog = { id: number; title: string; description: string; date: string | null; is_active: boolean; cover_url: string | null; sections_count: number; sections?: { heading: string; content: string }[] };
export type Query = {
  id: number;
  name: string;
  email_masked: string;
  message: string;
  status: "US" | "S";
  status_name: string;
  /** Timeline (null on messages from before it was recorded). */
  created_at?: string | null;
  read_at?: string | null;
  answered_at?: string | null;
  solved_at?: string | null;
};
export type QueryDetail = Query & { replies: { by: string; at: string | null; text: string }[] };
export type Dashboard = {
  generated_at: string;
  users: { total: number; today: number; this_month: number; last_month: number; blocked: number; by_role: Record<string, number> };
  farms: number;
  cows: number;
  shops: number;
  shops_open: number;
  subscriptions: { active: number; total: number };
  devices_sold: number;
  revenue: number;
  signups: MonthValue[];
  queries: { open: number; latest: Query[] };
  system: { cpu: number; memory: number; disk: number } | null;
};
export type Notice = { kind: "query" | "user"; id: number; title: string; text: string; at: string | null; href: string };
export type AuditRow = { id: number; actor: string; action: string; target_type: string; target_id: string; target: string; reason: string; at: string | null };
