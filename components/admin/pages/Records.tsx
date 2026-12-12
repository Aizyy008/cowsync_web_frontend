"use client";
import { Icon } from "@/components/public/Icon";
import type { Disease, Farm, Medicine, Shop, Vet } from "@/lib/admin/api";
import { fmtDate, fmtNum, fmtRs, useApi } from "@/lib/admin/hooks";
import { ExportMenu } from "../ExportMenu";
import ResourcePage, { type ResourceConfig } from "../Resource";
import { Avatar, CellButton } from "../ui";

const n = (v: number, one: string, many: string) => `${fmtNum(v)} ${v === 1 ? one : many}`;
const thumb = (src: string | null, icon: string, tone: string) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="adm-thumb" src={src} alt="" loading="lazy" referrerPolicy="no-referrer" />
  ) : (
    <span className={`adm-thumb none ${tone}`} aria-hidden="true">
      <Icon name={icon} size={18} />
    </span>
  );
const cover = (src: string | null) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="adm-cover" src={src} alt="" referrerPolicy="no-referrer" />
  ) : null;
const editBtn = (label: string, onClick: () => void) => (
  <div className="adm-row-actions">
    <button type="button" className="btn btn-ghost btn-sm" onClick={onClick} aria-label={label}>
      <Icon name="pen" size={15} />
      Edit
    </button>
  </div>
);

// ---------- farms ----------
const farms: ResourceConfig<Farm> = {
  path: "admin/farms/",
  noun: "farm",
  plural: "farms",
  title: "Farms",
  subtitle: (c) => (c === null ? "Loading farms…" : `${fmtNum(c)} ${c === 1 ? "farm" : "farms"} on CowSync`),
  addLabel: "Add farm",
  addTitle: "Create a farm for a farmer",
  addDesc: "Use this when you onboard a farm owner in person. They can change it later in their dashboard.",
  editTitle: (f) => `Edit ${f.name || "farm"}`,
  art: "farms",
  emptyTitle: "No farms yet",
  emptyText: "Farms appear here when farm owners add them, or when you create one for a farmer.",
  searchPlaceholder: "Search farm, owner or location",
  sorts: [
    { value: "", label: "Newest first" },
    { value: "name", label: "Name A to Z" },
    { value: "-cows", label: "Most cows" },
  ],
  exportName: "farms",
  exportDates: true,
  detailActions: (r) => (
    <ExportMenu path={`admin/farms/${r.id}/report/`} noun={`report for ${r.name || "this farm"}`} label="Farm report" dateRange up />
  ),
  cols: (open, edit) => [
    {
      key: "farm",
      head: "Farm",
      cell: (f) => (
        <CellButton onClick={() => open(f)} label={`Open ${f.name}`}>
          <span className="cellflex">
            {thumb(f.image_url, "farm", "tone-herd")}
            <span>
              <b>{f.name || `Farm ${f.id}`}</b>
              <span className="cellsub" style={{ display: "block" }}>
                F-{String(f.id).padStart(4, "0")}
              </span>
            </span>
          </span>
        </CellButton>
      ),
    },
    { key: "owner", head: "Owner", cell: (f) => (<span><span style={{ color: "var(--ink)" }}>{f.owner.name}</span><span className="cellsub" style={{ display: "block" }}>@{f.owner.username}</span></span>) },
    { key: "loc", head: "Location", cell: (f) => <span className="clip">{f.location || "–"}</span> },
    { key: "cows", head: "Cows", className: "r num", cell: (f) => fmtNum(f.cows) },
    { key: "created", head: "Created", className: "nowrap", cell: (f) => fmtDate(f.created_at) },
    { key: "act", head: "", className: "r", cell: (f) => editBtn(`Edit ${f.name}`, () => edit(f)) },
  ],
  list: { lead: (f) => thumb(f.image_url, "farm", "tone-herd"), title: (f) => f.name || `Farm ${f.id}`, sub: (f) => [f.owner?.name, n(f.cows || 0, "cow", "cows")].filter(Boolean).join(" · ") },
  detailTitle: (f) => f.name || `Farm ${f.id}`,
  details: (f) => (
    <>
      {cover(f.image_url)}
      <div className="adm-dhead">
        <div>
          <h2>{f.name || `Farm ${f.id}`}</h2>
          <p className="muted">
            F-{String(f.id).padStart(4, "0")}
            {f.location ? ` · ${f.location}` : ""}
          </p>
        </div>
      </div>
      <dl className="kv">
        <dt>Owner</dt>
        <dd>
          {f.owner.name} · @{f.owner.username}
        </dd>
        <dt>Cows</dt>
        <dd>{fmtNum(f.impact?.cows ?? f.cows)}</dd>
        <dt>Created</dt>
        <dd>{fmtDate(f.created_at)}</dd>
      </dl>
      <div className="lockline">
        <Icon name="info" size={14} />
        Day-to-day changes (cows, milk, fences) are made by the farm owner.
      </div>
    </>
  ),
  fields: [
    { name: "farm_name", label: "Farm name", kind: "text", required: true, placeholder: "e.g. Tehseen Farm", max: 200 },
    { name: "farm_location", label: "Location", kind: "text", required: true, placeholder: "e.g. city or village", max: 500 },
    { name: "farmer", label: "Owner's username", kind: "text", required: true, createOnly: true, placeholder: "e.g. ali_raza", hint: "Must be an existing farm owner account.", full: true, max: 150 },
  ],
  toForm: (f) => ({ farm_name: f.name, farm_location: f.location }),
  image: { field: "image", label: "Farm photo", current: (f) => f.image_url },
  deleteText: (f) => `${f.impact?.cows ? `${n(f.impact.cows, "cow record", "cow records")} on this farm will be removed too. ` : ""}This can't be undone.`,
};

// ---------- shops ----------
const shops: ResourceConfig<Shop> = {
  path: "admin/shops/",
  noun: "shop",
  plural: "shops",
  title: "Shops",
  subtitle: (c) => (c === null ? "Loading shops…" : `${fmtNum(c)} dairy ${c === 1 ? "shop" : "shops"} on the marketplace`),
  addLabel: "Add shop",
  addTitle: "Add a shop",
  addDesc: "For onboarding a shop owner in person. Products and orders are managed in the app.",
  editTitle: (s) => `Edit ${s.name || "shop"}`,
  art: "shops",
  emptyTitle: "No shops yet",
  emptyText: "Shops appear when shop owners open one in the app, or when you add one for them.",
  searchPlaceholder: "Search shop, owner or location",
  filters: [{ key: "status", label: "Status", options: [{ value: "", label: "Any status" }, { value: "Open", label: "Open" }, { value: "Closed", label: "Closed" }] }],
  exportName: "shops",
  exportDates: true,
  cols: (open, edit) => [
    {
      key: "shop",
      head: "Shop",
      cell: (s) => (
        <CellButton onClick={() => open(s)} label={`Open ${s.name}`}>
          <span className="cellflex">
            {thumb(s.image_url, "store", "tone-land")}
            <span>
              <b>{s.name || `Shop ${s.id}`}</b>
              <span className="cellsub" style={{ display: "block" }}>
                {s.location || "No address"}
              </span>
            </span>
          </span>
        </CellButton>
      ),
    },
    { key: "owner", head: "Owner", cell: (s) => (<span><span style={{ color: "var(--ink)" }}>{s.owner.name}</span><span className="cellsub" style={{ display: "block" }}>@{s.owner.username}</span></span>) },
    { key: "status", head: "Status", cell: (s) => <span className={`chip ${s.status === "Open" ? "chip-ok" : ""}`}>{s.status}</span> },
    { key: "products", head: "Products", className: "r num", cell: (s) => fmtNum(s.products) },
    { key: "created", head: "Created", className: "nowrap", cell: (s) => fmtDate(s.created_at) },
    { key: "act", head: "", className: "r", cell: (s) => editBtn(`Edit ${s.name}`, () => edit(s)) },
  ],
  list: { lead: (s) => thumb(s.image_url, "store", "tone-land"), title: (s) => s.name || `Shop ${s.id}`, sub: (s) => [s.owner?.name, s.products == null ? null : n(s.products, "product", "products")].filter(Boolean).join(" · ") || "No details yet", trail: (s) => <span className={`chip ${s.status === "Open" ? "chip-ok" : ""}`}>{s.status}</span> },
  detailTitle: (s) => s.name || `Shop ${s.id}`,
  details: (s) => (
    <>
      {cover(s.image_url)}
      <div className="adm-dhead">
        <div>
          <h2>{s.name || `Shop ${s.id}`}</h2>
          <div className="chips">
            <span className={`chip ${s.status === "Open" ? "chip-ok" : ""}`}>{s.status}</span>
          </div>
        </div>
      </div>
      <dl className="kv">
        <dt>Owner</dt>
        <dd>
          {s.owner.name} · @{s.owner.username}
        </dd>
        <dt>Address</dt>
        <dd>{s.location || "–"}</dd>
        <dt>Products</dt>
        <dd>{fmtNum(s.impact?.products ?? s.products)}</dd>
        <dt>Orders</dt>
        <dd>{fmtNum(s.impact?.orders ?? null)}</dd>
        <dt>Created</dt>
        <dd>{fmtDate(s.created_at)}</dd>
      </dl>
    </>
  ),
  fields: [
    { name: "shop_name", label: "Shop name", kind: "text", required: true, placeholder: "e.g. F-10 Milk Shop", max: 200 },
    { name: "shop_status", label: "Status", kind: "select", required: true, options: [{ value: "Open", label: "Open" }, { value: "Closed", label: "Closed" }] },
    { name: "shop_location", label: "Address", kind: "text", required: true, placeholder: "e.g. Jinnah Avenue, Islamabad", full: true, max: 500 },
    { name: "owner", label: "Owner's username", kind: "text", required: true, createOnly: true, placeholder: "e.g. imran_dairy", hint: "Must be an existing shop owner account.", full: true, max: 150 },
  ],
  toForm: (s) => ({ shop_name: s.name, shop_location: s.location, shop_status: s.status }),
  image: { field: "image", label: "Shop photo", current: (s) => s.image_url },
  deleteText: (s) => {
    const parts = [s.impact?.products ? n(s.impact.products, "product", "products") : "", s.impact?.orders ? n(s.impact.orders, "order", "orders") : ""].filter(Boolean);
    return `${parts.length ? `Its ${parts.join(" and ")} will be removed too. ` : ""}This can't be undone.`;
  },
};

export function Farms() {
  return <ResourcePage cfg={farms} />;
}
export function Shops() {
  return <ResourcePage cfg={shops} />;
}

// ---------- medicines ----------
export function Medicines() {
  const { data: diseases } = useApi<Disease[]>("admin/diseases/");
  const opts = (diseases || []).map((d) => ({ value: String(d.id), label: d.name }));
  const names = Array.from(new Map((diseases || []).map((d) => [d.code, d.name])).entries());
  const cfg: ResourceConfig<Medicine> = {
    path: "admin/medicines/",
    noun: "medicine",
    plural: "medicines",
    title: "Medicines",
    subtitle: (c) => (c === null ? "Loading medicines…" : `${fmtNum(c)} ${c === 1 ? "medicine" : "medicines"} recommended to farmers`),
    addLabel: "Add medicine",
    addTitle: "Add medicine",
    addDesc: "Farmers see it as a treatment for the disease you choose.",
    editTitle: (m) => `Edit ${m.name}`,
    art: "medicines",
    emptyTitle: "No medicines yet",
    emptyText: "Add the treatments farmers should see for each disease.",
    searchPlaceholder: "Search medicine or composition",
    filters: [{ key: "disease", label: "Disease", options: [{ value: "", label: "All diseases" }, ...names.map(([code, name]) => ({ value: code, label: name }))] }],
    exportName: "medicines",
    beforeForm:
      diseases && diseases.length === 0 ? (
        <div className="alert alert-warn">
          <Icon name="alert" size={18} />
          <div>
            <b>No disease records yet</b>
            <p>A medicine is linked to a disease. Disease records are created when farmers log a diagnosis, so this list is empty for now.</p>
          </div>
        </div>
      ) : null,
    cols: (open, edit) => [
      {
        key: "med",
        head: "Medicine",
        cell: (m) => (
          <CellButton onClick={() => open(m)} label={`Open ${m.name}`}>
            <span className="cellflex">
              {thumb(m.image_url, "pill", "tone-land")}
              <b>{m.name}</b>
            </span>
          </CellButton>
        ),
      },
      { key: "disease", head: "Disease", cell: (m) => (m.disease ? <span className="chip plain tone-alert" style={{ background: "var(--t-bg)", color: "var(--t)" }}>{m.disease.name}</span> : "–") },
      { key: "comp", head: "Composition", cell: (m) => <span className="clip">{m.composition || "–"}</span> },
      { key: "how", head: "How to give it", cell: (m) => <span className="clip">{m.instructions || "–"}</span> },
      { key: "act", head: "", className: "r", cell: (m) => editBtn(`Edit ${m.name}`, () => edit(m)) },
    ],
    list: { lead: (m) => thumb(m.image_url, "pill", "tone-land"), title: (m) => m.name, sub: (m) => m.disease?.name || "No disease linked" },
    detailTitle: (m) => m.name,
    details: (m) => (
      <>
        {cover(m.image_url)}
        <div className="adm-dhead">
          <div>
            <h2>{m.name}</h2>
            {m.disease && (
              <div className="chips">
                <span className="chip plain tone-alert" style={{ background: "var(--t-bg)", color: "var(--t)" }}>
                  {m.disease.name}
                </span>
              </div>
            )}
          </div>
        </div>
        <dl className="kv">
          <dt>Composition</dt>
          <dd>{m.composition || "–"}</dd>
          <dt>How to give it</dt>
          <dd>{m.instructions || "–"}</dd>
          <dt>Benefits</dt>
          <dd>{m.benefits || "–"}</dd>
          <dt>Description</dt>
          <dd style={{ whiteSpace: "pre-wrap" }}>{m.description || "–"}</dd>
        </dl>
      </>
    ),
    fields: [
      { name: "medicine_name", label: "Medicine name", kind: "text", required: true, placeholder: "e.g. Oxytetracycline injection", max: 100 },
      { name: "disease", label: "Disease", kind: "select", required: true, options: opts },
      { name: "medicine_composition", label: "Composition", kind: "text", required: true, placeholder: "e.g. Oxytetracycline 20%", full: true, max: 1000 },
      { name: "in_taking_instructions", label: "How to give it", kind: "textarea", required: true, placeholder: "e.g. 5 ml into the muscle every 12 hours", max: 500 },
      { name: "medicine_benefits", label: "Benefits", kind: "text", required: true, placeholder: "e.g. Clears bacterial udder infection", full: true, max: 500 },
      { name: "medicine_description", label: "Description", kind: "textarea", required: true, max: 3000 },
    ],
    toForm: (m) => ({ medicine_name: m.name, disease: m.disease ? String(m.disease.id) : "", medicine_composition: m.composition, in_taking_instructions: m.instructions, medicine_benefits: m.benefits, medicine_description: m.description }),
    image: { field: "image", label: "Product photo", current: (m) => m.image_url },
    deleteText: (m) => `Farmers will no longer see it as a treatment${m.disease ? ` for ${m.disease.name}` : ""}. This can't be undone.`,
  };
  return <ResourcePage cfg={cfg} />;
}

// ---------- vets ----------
const vets: ResourceConfig<Vet> = {
  path: "admin/vets/",
  noun: "veterinarian",
  plural: "veterinarians",
  title: "Veterinarians",
  subtitle: (c) => (c === null ? "Loading the directory…" : `${fmtNum(c)} ${c === 1 ? "vet" : "vets"} in the farmer directory`),
  addLabel: "Add vet",
  addTitle: "Add veterinarian",
  addDesc: "Listed in the farmer directory and in nearby search.",
  editTitle: (v) => `Edit Dr ${v.name}`,
  art: "vets",
  emptyTitle: "No vets listed yet",
  emptyText: "Add veterinarians so farmers can find help close to their farm.",
  searchPlaceholder: "Search vet, clinic or speciality",
  sorts: [
    { value: "", label: "Name A to Z" },
    { value: "fee", label: "Lowest fee" },
    { value: "-fee", label: "Highest fee" },
  ],
  exportName: "vets",
  cols: (open, edit) => [
    {
      key: "vet",
      head: "Veterinarian",
      cell: (v) => (
        <CellButton onClick={() => open(v)} label={`Open Dr ${v.name}`}>
          <span className="cellflex">
            <Avatar name={v.name} src={v.image_url} tone="tone-land" />
            <span>
              <b>Dr {v.name}</b>
              <span className="cellsub" style={{ display: "block" }}>
                {v.clinic || "No clinic"}
              </span>
            </span>
          </span>
        </CellButton>
      ),
    },
    { key: "spec", head: "Speciality", cell: (v) => <span className="clip">{v.speciality || "–"}</span> },
    { key: "phone", head: "Phone", className: "nowrap num", cell: (v) => v.phone || "–" },
    { key: "fee", head: "Fee", className: "r nowrap num", cell: (v) => fmtRs(v.fee) },
    { key: "hours", head: "Hours", cell: (v) => <span className="clip">{v.hours || "–"}</span> },
    { key: "act", head: "", className: "r", cell: (v) => editBtn(`Edit Dr ${v.name}`, () => edit(v)) },
  ],
  list: { lead: (v) => <Avatar name={v.name} src={v.image_url} tone="tone-land" />, title: (v) => `Dr ${v.name}`, sub: (v) => [v.speciality, fmtRs(v.fee)].filter(Boolean).join(" · ") },
  detailTitle: (v) => `Dr ${v.name}`,
  details: (v) => (
    <>
      <div className="adm-dhead">
        <Avatar name={v.name} src={v.image_url} size="lg" tone="tone-land" />
        <div>
          <h2>Dr {v.name}</h2>
          <p className="muted">{v.speciality}</p>
        </div>
      </div>
      <dl className="kv">
        <dt>Clinic</dt>
        <dd>{v.clinic || "–"}</dd>
        <dt>Address</dt>
        <dd>{v.address || "–"}</dd>
        <dt>Phone</dt>
        <dd className="num">{v.phone || "–"}</dd>
        <dt>Email</dt>
        <dd>{v.email || "–"}</dd>
        <dt>Fee</dt>
        <dd>{fmtRs(v.fee)}</dd>
        <dt>Hours</dt>
        <dd>{v.hours || "–"}</dd>
        <dt>Map location</dt>
        <dd className="num">{v.latitude != null && v.longitude != null ? `${v.latitude.toFixed(5)}, ${v.longitude.toFixed(5)}` : "Not set, so farmers see no route"}</dd>
      </dl>
      {v.about && <p className="muted" style={{ marginTop: 12, whiteSpace: "pre-line" }}>{v.about}</p>}
    </>
  ),
  fields: [
    { name: "first_name", label: "First name", kind: "text", required: true, placeholder: "e.g. Asad", max: 100 },
    { name: "last_name", label: "Last name", kind: "text", required: true, placeholder: "e.g. Khan", max: 100 },
    { name: "speciality", label: "Speciality", kind: "text", required: true, placeholder: "e.g. Large-animal medicine", max: 1000 },
    { name: "clinic_name", label: "Clinic", kind: "text", required: true, placeholder: "e.g. Margalla Vet Clinic", max: 255 },
    { name: "contact_number", label: "Phone", kind: "tel", required: true, placeholder: "e.g. 0300 1234567", max: 30 },
    { name: "email", label: "Email", kind: "email", required: true, placeholder: "name@clinic.pk", max: 100 },
    { name: "appointment_fees", label: "Appointment fee (Rs)", kind: "number", required: true, placeholder: "e.g. 1500", max: 9 },
    { name: "availability_timing", label: "Hours", kind: "text", placeholder: "e.g. Mon to Sat, 9:00 to 17:00", max: 300 },
    { name: "veterinarian_address", label: "Address", kind: "text", required: true, placeholder: "e.g. Chak Shahzad, Islamabad", full: true, max: 1000 },
    { name: "about", label: "About the clinic", kind: "textarea", placeholder: "Services, animals treated, farm visits, emergency cover", max: 2000, hint: "Shown to farmers on the clinic page." },
    { name: "location", label: "Map location", kind: "pin", addressFrom: "veterinarian_address", hint: "Lets farmers see the road distance and route to the clinic." },
  ],
  // toForm: (v) => ({ first_name: v.first_name, last_name: v.last_name, speciality: v.speciality, clinic_name: v.clinic, contact_number: v.phone, email: v.email, appointment_fees: String(v.fee ?? ""), availability_timing: v.hours, veterinarian_address: v.address }),
  toForm: (v) => ({ first_name: v.first_name, last_name: v.last_name, speciality: v.speciality, clinic_name: v.clinic, contact_number: v.phone, email: v.email, appointment_fees: String(v.fee ?? ""), availability_timing: v.hours, veterinarian_address: v.address, about: v.about || "", location: v.latitude != null && v.longitude != null ? `${v.latitude}, ${v.longitude}` : "" }),
  image: { field: "image", label: "Photo", current: (v) => v.image_url },
  deleteText: () => "Farmers will no longer find them in the directory. This can't be undone.",
};

export function Vets() {
  return <ResourcePage cfg={vets} />;
}
