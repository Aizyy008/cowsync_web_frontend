"use client";
import { Icon } from "@/components/public/Icon";
import type { Disease, Farm, Medicine, Shop, Vet } from "@/lib/admin/api";
// import { fmtDate, fmtNum, fmtRs, useApi } from "@/lib/admin/hooks";
import { useMemo } from "react";
import { useApi } from "@/lib/admin/hooks";
import { useFmt, useT } from "@/lib/i18n/client";
import { ExportMenu } from "../ExportMenu";
import ResourcePage, { type ResourceConfig } from "../Resource";
import { Avatar, CellButton } from "../ui";

// const n = (v: number, one: string, many: string) => `${fmtNum(v)} ${v === 1 ? one : many}`;
// The configs are built per language: each takes the translator and the number/date formatters.
type Tr = (en: string, vars?: Record<string, string | number>) => string;
type Fm = ReturnType<typeof useFmt>;
const words = (tr: Tr, fm: Fm) => ({
  n: (v: number, one: string, many: string) => fm.plural(v, one, many),
  fmtNum: fm.num,
  fmtRs: fm.rs,
  fmtDate: (iso: string | null | undefined) => fm.date(iso),
  editBtn: (label: string, onClick: () => void) => (
    <div className="adm-row-actions">
      <button type="button" className="btn btn-ghost btn-sm" onClick={onClick} aria-label={label}>
        <Icon name="pen" size={15} />
        {tr("Edit")}
      </button>
    </div>
  ),
});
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
// const editBtn = (label: string, onClick: () => void) => (
//   <div className="adm-row-actions">
//     <button type="button" className="btn btn-ghost btn-sm" onClick={onClick} aria-label={label}>
//       <Icon name="pen" size={15} />
//       Edit
//     </button>
//   </div>
// );

// ---------- farms ----------
const farms = (tr: Tr, fm: Fm): ResourceConfig<Farm> => {
  const { n, fmtNum, fmtDate, editBtn } = words(tr, fm);
  const farmName = (f: Farm) => f.name || tr("Farm {n}", { n: f.id });
  return {
  path: "admin/farms/",
  noun: tr("farm"),
  plural: tr("farms"),
  title: tr("Farms"),
  subtitle: (c) => (c === null ? tr("Loading farms…") : tr("{farms} on CowSync", { farms: n(c, "farm", "farms") })),
  addLabel: tr("Add farm"),
  addTitle: tr("Create a farm for a farmer"),
  addDesc: tr("Use this when you onboard a farm owner in person. They can change it later in their dashboard."),
  editTitle: (f) => (f.name ? tr("Edit {name}", { name: f.name }) : tr("Edit farm")),
  art: "farms",
  emptyTitle: tr("No farms yet"),
  emptyText: tr("Farms appear here when farm owners add them, or when you create one for a farmer."),
  searchPlaceholder: tr("Search farm, owner or location"),
  sorts: [
    { value: "", label: tr("Newest first") },
    { value: "name", label: tr("Name A to Z") },
    { value: "-cows", label: tr("Most cows") },
  ],
  exportName: "farms",
  exportDates: true,
  detailActions: (r) => (
    <ExportMenu path={`admin/farms/${r.id}/report/`} noun={r.name ? tr("report for {name}", { name: r.name }) : tr("report for this farm")} label={tr("Farm report")} dateRange up />
  ),
  cols: (open, edit) => [
    {
      key: "farm",
      head: tr("Farm"),
      cell: (f) => (
        <CellButton onClick={() => open(f)} label={tr("Open {name}", { name: farmName(f) })}>
          <span className="cellflex">
            {thumb(f.image_url, "farm", "tone-herd")}
            <span>
              <b>{farmName(f)}</b>
              <span className="cellsub" style={{ display: "block" }}>
                F-{String(f.id).padStart(4, "0")}
              </span>
            </span>
          </span>
        </CellButton>
      ),
    },
    { key: "owner", head: tr("Owner"), cell: (f) => (<span><span style={{ color: "var(--ink)" }}>{f.owner.name}</span><span className="cellsub" style={{ display: "block" }}><bdi>@{f.owner.username}</bdi></span></span>) },
    { key: "loc", head: tr("Location"), cell: (f) => <span className="clip">{f.location || "–"}</span> },
    { key: "cows", head: tr("Cows"), className: "r num", cell: (f) => fmtNum(f.cows) },
    { key: "created", head: tr("Created"), className: "nowrap", cell: (f) => fmtDate(f.created_at) },
    { key: "act", head: "", className: "r", cell: (f) => editBtn(tr("Edit {name}", { name: farmName(f) }), () => edit(f)) },
  ],
  list: { lead: (f) => thumb(f.image_url, "farm", "tone-herd"), title: farmName, sub: (f) => [f.owner?.name, n(f.cows || 0, "cow", "cows")].filter(Boolean).join(" · ") },
  detailTitle: farmName,
  details: (f) => (
    <>
      {cover(f.image_url)}
      <div className="adm-dhead">
        <div>
          <h2>{farmName(f)}</h2>
          <p className="muted">
            F-{String(f.id).padStart(4, "0")}
            {f.location ? ` · ${f.location}` : ""}
          </p>
        </div>
      </div>
      <dl className="kv">
        <dt>{tr("Owner")}</dt>
        <dd>
          {f.owner.name} · <bdi>@{f.owner.username}</bdi>
        </dd>
        <dt>{tr("Cows")}</dt>
        <dd>{fmtNum(f.impact?.cows ?? f.cows)}</dd>
        <dt>{tr("Created")}</dt>
        <dd>{fmtDate(f.created_at)}</dd>
      </dl>
      <div className="lockline">
        <Icon name="info" size={14} />
        {tr("Day-to-day changes (cows, milk, fences) are made by the farm owner.")}
      </div>
    </>
  ),
  fields: [
    { name: "farm_name", label: tr("Farm name"), kind: "text", required: true, placeholder: tr("e.g. Tehseen Farm"), max: 200 },
    { name: "farm_location", label: tr("Location"), kind: "text", required: true, placeholder: tr("e.g. city or village"), max: 500 },
    { name: "farmer", label: tr("Owner's username"), kind: "text", required: true, createOnly: true, placeholder: tr("e.g. ali_raza"), hint: tr("Must be an existing farm owner account."), full: true, max: 150 },
  ],
  toForm: (f) => ({ farm_name: f.name, farm_location: f.location }),
  image: { field: "image", label: tr("Farm photo"), current: (f) => f.image_url },
  deleteText: (f) => (f.impact?.cows ? tr("{records} on this farm will be removed too. ", { records: n(f.impact.cows, "cow record", "cow records") }) : "") + tr("This can't be undone."),
  };
};

// ---------- shops ----------
const shops = (tr: Tr, fm: Fm): ResourceConfig<Shop> => {
  const { n, fmtNum, fmtDate, editBtn } = words(tr, fm);
  const shopName = (s: Shop) => s.name || tr("Shop {n}", { n: s.id });
  const status = (s: Shop) => <span className={`chip ${s.status === "Open" ? "chip-ok" : ""}`}>{tr(s.status)}</span>;
  return {
  path: "admin/shops/",
  noun: tr("shop"),
  plural: tr("shops"),
  title: tr("Shops"),
  subtitle: (c) => (c === null ? tr("Loading shops…") : tr(c === 1 ? "{n} dairy shop on the marketplace" : "{n} dairy shops on the marketplace", { n: fmtNum(c) })),
  addLabel: tr("Add shop"),
  addTitle: tr("Add a shop"),
  addDesc: tr("For onboarding a shop owner in person. Products and orders are managed in the app."),
  editTitle: (s) => (s.name ? tr("Edit {name}", { name: s.name }) : tr("Edit shop")),
  art: "shops",
  emptyTitle: tr("No shops yet"),
  emptyText: tr("Shops appear when shop owners open one in the app, or when you add one for them."),
  searchPlaceholder: tr("Search shop, owner or location"),
  filters: [{ key: "status", label: tr("Status"), options: [{ value: "", label: tr("Any status") }, { value: "Open", label: tr("Open") }, { value: "Closed", label: tr("Closed") }] }],
  exportName: "shops",
  exportDates: true,
  cols: (open, edit) => [
    {
      key: "shop",
      head: tr("Shop"),
      cell: (s) => (
        <CellButton onClick={() => open(s)} label={tr("Open {name}", { name: shopName(s) })}>
          <span className="cellflex">
            {thumb(s.image_url, "store", "tone-land")}
            <span>
              <b>{shopName(s)}</b>
              <span className="cellsub" style={{ display: "block" }}>
                {s.location || tr("No address")}
              </span>
            </span>
          </span>
        </CellButton>
      ),
    },
    { key: "owner", head: tr("Owner"), cell: (s) => (<span><span style={{ color: "var(--ink)" }}>{s.owner.name}</span><span className="cellsub" style={{ display: "block" }}><bdi>@{s.owner.username}</bdi></span></span>) },
    { key: "status", head: tr("Status"), cell: status },
    { key: "products", head: tr("Products"), className: "r num", cell: (s) => fmtNum(s.products) },
    { key: "created", head: tr("Created"), className: "nowrap", cell: (s) => fmtDate(s.created_at) },
    { key: "act", head: "", className: "r", cell: (s) => editBtn(tr("Edit {name}", { name: shopName(s) }), () => edit(s)) },
  ],
  list: { lead: (s) => thumb(s.image_url, "store", "tone-land"), title: shopName, sub: (s) => [s.owner?.name, s.products == null ? null : n(s.products, "product", "products")].filter(Boolean).join(" · ") || tr("No details yet"), trail: status },
  detailTitle: shopName,
  details: (s) => (
    <>
      {cover(s.image_url)}
      <div className="adm-dhead">
        <div>
          <h2>{shopName(s)}</h2>
          <div className="chips">{status(s)}</div>
        </div>
      </div>
      <dl className="kv">
        <dt>{tr("Owner")}</dt>
        <dd>
          {s.owner.name} · <bdi>@{s.owner.username}</bdi>
        </dd>
        <dt>{tr("Address")}</dt>
        <dd>{s.location || "–"}</dd>
        <dt>{tr("Products")}</dt>
        <dd>{fmtNum(s.impact?.products ?? s.products)}</dd>
        <dt>{tr("Orders")}</dt>
        <dd>{fmtNum(s.impact?.orders ?? null)}</dd>
        <dt>{tr("Created")}</dt>
        <dd>{fmtDate(s.created_at)}</dd>
      </dl>
    </>
  ),
  fields: [
    { name: "shop_name", label: tr("Shop name"), kind: "text", required: true, placeholder: tr("e.g. F-10 Milk Shop"), max: 200 },
    { name: "shop_status", label: tr("Status"), kind: "select", required: true, options: [{ value: "Open", label: tr("Open") }, { value: "Closed", label: tr("Closed") }] },
    { name: "shop_location", label: tr("Address"), kind: "text", required: true, placeholder: tr("e.g. Jinnah Avenue, Islamabad"), full: true, max: 500 },
    { name: "owner", label: tr("Owner's username"), kind: "text", required: true, createOnly: true, placeholder: tr("e.g. imran_dairy"), hint: tr("Must be an existing shop owner account."), full: true, max: 150 },
  ],
  toForm: (s) => ({ shop_name: s.name, shop_location: s.location, shop_status: s.status }),
  image: { field: "image", label: tr("Shop photo"), current: (s) => s.image_url },
  deleteText: (s) => {
    const parts = [s.impact?.products ? n(s.impact.products, "product", "products") : "", s.impact?.orders ? n(s.impact.orders, "order", "orders") : ""].filter(Boolean);
    // return `${parts.length ? `Its ${parts.join(" and ")} will be removed too. ` : ""}This can't be undone.`;
    return (parts.length ? tr("Its {what} will be removed too. ", { what: parts.join(tr(" and ")) }) : "") + tr("This can't be undone.");
  },
  };
};

export function Farms() {
  const tr = useT();
  const fm = useFmt();
  const cfg = useMemo(() => farms(tr, fm), [tr, fm]);
  return <ResourcePage cfg={cfg} />;
}
export function Shops() {
  const tr = useT();
  const fm = useFmt();
  const cfg = useMemo(() => shops(tr, fm), [tr, fm]);
  return <ResourcePage cfg={cfg} />;
}

// ---------- medicines ----------
export function Medicines() {
  const tr = useT();
  const fm = useFmt();
  const { fmtNum, editBtn } = words(tr, fm);
  const { data: diseases } = useApi<Disease[]>("admin/diseases/");
  const opts = (diseases || []).map((d) => ({ value: String(d.id), label: tr(d.name) }));
  const names = Array.from(new Map((diseases || []).map((d) => [d.code, d.name])).entries());
  const cfg: ResourceConfig<Medicine> = {
    path: "admin/medicines/",
    noun: tr("medicine"),
    plural: tr("medicines"),
    title: tr("Medicines"),
    subtitle: (c) => (c === null ? tr("Loading medicines…") : tr(c === 1 ? "{n} medicine recommended to farmers" : "{n} medicines recommended to farmers", { n: fmtNum(c) })),
    addLabel: tr("Add medicine"),
    addTitle: tr("Add medicine"),
    addDesc: tr("Farmers see it as a treatment for the disease you choose."),
    editTitle: (m) => tr("Edit {name}", { name: m.name }),
    art: "medicines",
    emptyTitle: tr("No medicines yet"),
    emptyText: tr("Add the treatments farmers should see for each disease."),
    searchPlaceholder: tr("Search medicine or composition"),
    filters: [{ key: "disease", label: tr("Disease"), options: [{ value: "", label: tr("All diseases") }, ...names.map(([code, name]) => ({ value: code, label: tr(name) }))] }],
    exportName: "medicines",
    beforeForm:
      diseases && diseases.length === 0 ? (
        <div className="alert alert-warn">
          <Icon name="alert" size={18} />
          <div>
            <b>{tr("No disease records yet")}</b>
            <p>{tr("A medicine is linked to a disease. Disease records are created when farmers log a diagnosis, so this list is empty for now.")}</p>
          </div>
        </div>
      ) : null,
    cols: (open, edit) => [
      {
        key: "med",
        head: tr("Medicine"),
        cell: (m) => (
          <CellButton onClick={() => open(m)} label={tr("Open {name}", { name: m.name })}>
            <span className="cellflex">
              {thumb(m.image_url, "pill", "tone-land")}
              <b>{m.name}</b>
            </span>
          </CellButton>
        ),
      },
      { key: "disease", head: tr("Disease"), cell: (m) => (m.disease ? <span className="chip plain tone-alert" style={{ background: "var(--t-bg)", color: "var(--t)" }}>{tr(m.disease.name)}</span> : "–") },
      { key: "comp", head: tr("Composition"), cell: (m) => <span className="clip">{m.composition || "–"}</span> },
      { key: "how", head: tr("How to give it"), cell: (m) => <span className="clip">{m.instructions || "–"}</span> },
      { key: "act", head: "", className: "r", cell: (m) => editBtn(tr("Edit {name}", { name: m.name }), () => edit(m)) },
    ],
    list: { lead: (m) => thumb(m.image_url, "pill", "tone-land"), title: (m) => m.name, sub: (m) => (m.disease?.name ? tr(m.disease.name) : tr("No disease linked")) },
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
                  {tr(m.disease.name)}
                </span>
              </div>
            )}
          </div>
        </div>
        <dl className="kv">
          <dt>{tr("Composition")}</dt>
          <dd>{m.composition || "–"}</dd>
          <dt>{tr("How to give it")}</dt>
          <dd>{m.instructions || "–"}</dd>
          <dt>{tr("Benefits")}</dt>
          <dd>{m.benefits || "–"}</dd>
          <dt>{tr("Description")}</dt>
          <dd style={{ whiteSpace: "pre-wrap" }}>{m.description || "–"}</dd>
        </dl>
      </>
    ),
    fields: [
      { name: "medicine_name", label: tr("Medicine name"), kind: "text", required: true, placeholder: tr("e.g. Oxytetracycline injection"), max: 100 },
      { name: "disease", label: tr("Disease"), kind: "select", required: true, options: opts },
      { name: "medicine_composition", label: tr("Composition"), kind: "text", required: true, placeholder: tr("e.g. Oxytetracycline 20%"), full: true, max: 1000 },
      { name: "in_taking_instructions", label: tr("How to give it"), kind: "textarea", required: true, placeholder: tr("e.g. 5 ml into the muscle every 12 hours"), max: 500 },
      { name: "medicine_benefits", label: tr("Benefits"), kind: "text", required: true, placeholder: tr("e.g. Clears bacterial udder infection"), full: true, max: 500 },
      { name: "medicine_description", label: tr("Description"), kind: "textarea", required: true, max: 3000 },
    ],
    toForm: (m) => ({ medicine_name: m.name, disease: m.disease ? String(m.disease.id) : "", medicine_composition: m.composition, in_taking_instructions: m.instructions, medicine_benefits: m.benefits, medicine_description: m.description }),
    image: { field: "image", label: tr("Product photo"), current: (m) => m.image_url },
    deleteText: (m) => (m.disease ? tr("Farmers will no longer see it as a treatment for {disease}. This can't be undone.", { disease: tr(m.disease.name) }) : tr("Farmers will no longer see it as a treatment. This can't be undone.")),
  };
  return <ResourcePage cfg={cfg} />;
}

// ---------- vets ----------
const vets = (tr: Tr, fm: Fm): ResourceConfig<Vet> => {
  const { fmtRs, editBtn } = words(tr, fm);
  const dr = (v: Vet) => tr("Dr {name}", { name: v.name });
  return {
  path: "admin/vets/",
  noun: tr("veterinarian"),
  plural: tr("veterinarians"),
  title: tr("Veterinarians"),
  subtitle: (c) => (c === null ? tr("Loading the directory…") : tr("{vets} in the farmer directory", { vets: fm.plural(c, "vet", "vets") })),
  addLabel: tr("Add vet"),
  addTitle: tr("Add veterinarian"),
  addDesc: tr("Listed in the farmer directory and in nearby search."),
  editTitle: (v) => tr("Edit {name}", { name: dr(v) }),
  art: "vets",
  emptyTitle: tr("No vets listed yet"),
  emptyText: tr("Add veterinarians so farmers can find help close to their farm."),
  searchPlaceholder: tr("Search vet, clinic or speciality"),
  sorts: [
    { value: "", label: tr("Name A to Z") },
    { value: "fee", label: tr("Lowest fee") },
    { value: "-fee", label: tr("Highest fee") },
  ],
  exportName: "vets",
  cols: (open, edit) => [
    {
      key: "vet",
      head: tr("Veterinarian"),
      cell: (v) => (
        <CellButton onClick={() => open(v)} label={tr("Open {name}", { name: dr(v) })}>
          <span className="cellflex">
            <Avatar name={v.name} src={v.image_url} tone="tone-land" />
            <span>
              <b>{dr(v)}</b>
              <span className="cellsub" style={{ display: "block" }}>
                {v.clinic || tr("No clinic")}
              </span>
            </span>
          </span>
        </CellButton>
      ),
    },
    { key: "spec", head: tr("Speciality"), cell: (v) => <span className="clip">{v.speciality || "–"}</span> },
    { key: "phone", head: tr("Phone"), className: "nowrap num", cell: (v) => (v.phone ? <bdi>{v.phone}</bdi> : "–") },
    { key: "fee", head: tr("Fee"), className: "r nowrap num", cell: (v) => fmtRs(v.fee) },
    { key: "hours", head: tr("Hours"), cell: (v) => <span className="clip">{v.hours || "–"}</span> },
    { key: "act", head: "", className: "r", cell: (v) => editBtn(tr("Edit {name}", { name: dr(v) }), () => edit(v)) },
  ],
  list: { lead: (v) => <Avatar name={v.name} src={v.image_url} tone="tone-land" />, title: dr, // sub: (v) => [v.speciality, fmtRs(v.fee)].filter(Boolean).join(" · ") },
  sub: (v) => (<>{v.speciality ? <><bdi>{v.speciality}</bdi> · </> : null}{fmtRs(v.fee)}</>) },
  detailTitle: dr,
  details: (v) => (
    <>
      <div className="adm-dhead">
        <Avatar name={v.name} src={v.image_url} size="lg" tone="tone-land" />
        <div>
          <h2>{dr(v)}</h2>
          <p className="muted">{v.speciality}</p>
        </div>
      </div>
      <dl className="kv">
        <dt>{tr("Clinic")}</dt>
        <dd>{v.clinic || "–"}</dd>
        <dt>{tr("Address")}</dt>
        <dd>{v.address || "–"}</dd>
        <dt>{tr("Phone")}</dt>
        <dd className="num">{v.phone ? <bdi>{v.phone}</bdi> : "–"}</dd>
        <dt>{tr("Email")}</dt>
        <dd>{v.email ? <bdi>{v.email}</bdi> : "–"}</dd>
        <dt>{tr("Fee")}</dt>
        <dd>{fmtRs(v.fee)}</dd>
        <dt>{tr("Hours")}</dt>
        <dd>{v.hours || "–"}</dd>
        <dt>{tr("Map location")}</dt>
        <dd className="num">{v.latitude != null && v.longitude != null ? <bdi>{`${v.latitude.toFixed(5)}, ${v.longitude.toFixed(5)}`}</bdi> : tr("Not set, so farmers see no route")}</dd>
      </dl>
      {v.about && <p className="muted" style={{ marginTop: 12, whiteSpace: "pre-line" }}>{v.about}</p>}
    </>
  ),
  fields: [
    { name: "first_name", label: tr("First name"), kind: "text", required: true, placeholder: tr("e.g. Asad"), max: 100 },
    { name: "last_name", label: tr("Last name"), kind: "text", required: true, placeholder: tr("e.g. Khan"), max: 100 },
    { name: "speciality", label: tr("Speciality"), kind: "text", required: true, placeholder: tr("e.g. Large-animal medicine"), max: 1000 },
    { name: "clinic_name", label: tr("Clinic"), kind: "text", required: true, placeholder: tr("e.g. Margalla Vet Clinic"), max: 255 },
    { name: "contact_number", label: tr("Phone"), kind: "tel", required: true, placeholder: tr("e.g. 0300 1234567"), max: 30 },
    { name: "email", label: tr("Email"), kind: "email", required: true, placeholder: tr("name@clinic.pk"), max: 100 },
    { name: "appointment_fees", label: tr("Appointment fee (Rs)"), kind: "number", required: true, placeholder: tr("e.g. 1500"), max: 9 },
    { name: "availability_timing", label: tr("Hours"), kind: "text", placeholder: tr("e.g. Mon to Sat, 9:00 to 17:00"), max: 300 },
    { name: "veterinarian_address", label: tr("Address"), kind: "text", required: true, placeholder: tr("e.g. Chak Shahzad, Islamabad"), full: true, max: 1000 },
    { name: "about", label: tr("About the clinic"), kind: "textarea", placeholder: tr("Services, animals treated, farm visits, emergency cover"), max: 2000, hint: tr("Shown to farmers on the clinic page.") },
    { name: "location", label: tr("Map location"), kind: "pin", addressFrom: "veterinarian_address", hint: tr("Lets farmers see the road distance and route to the clinic.") },
  ],
  // toForm: (v) => ({ first_name: v.first_name, last_name: v.last_name, speciality: v.speciality, clinic_name: v.clinic, contact_number: v.phone, email: v.email, appointment_fees: String(v.fee ?? ""), availability_timing: v.hours, veterinarian_address: v.address }),
  toForm: (v) => ({ first_name: v.first_name, last_name: v.last_name, speciality: v.speciality, clinic_name: v.clinic, contact_number: v.phone, email: v.email, appointment_fees: String(v.fee ?? ""), availability_timing: v.hours, veterinarian_address: v.address, about: v.about || "", location: v.latitude != null && v.longitude != null ? `${v.latitude}, ${v.longitude}` : "" }),
  image: { field: "image", label: tr("Photo"), current: (v) => v.image_url },
  deleteText: () => tr("Farmers will no longer find them in the directory. This can't be undone."),
  };
};

export function Vets() {
  const tr = useT();
  const fm = useFmt();
  const cfg = useMemo(() => vets(tr, fm), [tr, fm]);
  return <ResourcePage cfg={cfg} />;
}
