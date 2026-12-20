"use client";
import Link from "next/link";
import { Icon } from "@/components/public/Icon";
import { EmptyState, SkeletonRows } from "@/components/console/ui";
import { qs, useApi, useUrlState } from "@/lib/console/hooks";
import { FarmErrorState } from "./bits";
import { tk } from "@/lib/i18n";
import { useT } from "@/lib/i18n/client";

type Med = { id: number; name: string; composition: string; instructions: string; benefits: string; description: string; image_url: string | null; severity: "L" | "M" | "H" };
type Prevention = { diseases: { code: string; name: string; medicines: number }[]; medicines: Med[]; exact: boolean | null };

const SEV = [
  { v: "L", label: tk("Low") },
  { v: "M", label: tk("Moderate") },
  { v: "H", label: tk("High") },
] as const;
// const SEV_TEXT: Record<string, string> = { L: "low", M: "moderate", H: "high" };  // now whole sentences per severity, so Urdu word order works

export function PreventionPage() {
  const tr = useT();
  const url = useUrlState();
  const disease = url.get("disease");
  const severity = url.get("severity");
  const { data, error, reload } = useApi<Prevention>(qs("farm/prevention", { disease, severity }));
  const pick = data?.diseases.find((d) => d.code === disease) || null;

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Disease prevention")}</h1>
          <p className="muted">{tr("Medicines from the CowSync catalogue for each disease and how serious it is")}</p>
        </div>
      </div>

      <div className="alert alert-warn" style={{ marginBottom: 16 }}>
        <Icon name="alert" size={16} />
        <span>
          {tr("This is guidance, not a prescription. Doses depend on the cow's weight, age and condition:")} <Link className="frm-link" href="/farm/vets">{tr("confirm with a veterinarian")}</Link> {tr("before giving any medicine.")}
        </span>
      </div>

      {error && !data ? (
        <div className="card">
          <FarmErrorState error={error} onRetry={reload} />
        </div>
      ) : !data ? (
        <div className="card">
          <SkeletonRows rows={4} cols={3} />
        </div>
      ) : (
        <>
          <section aria-labelledby="frm-pv-d">
            <h2 id="frm-pv-d" className="frm-step-h">
              <span>1</span> {tr("Disease")}
            </h2>
            <div className="frm-pv-grid" role="radiogroup" aria-labelledby="frm-pv-d">
              {data.diseases.map((d) => (
                <button key={d.code} type="button" role="radio" aria-checked={disease === d.code} className={`card frm-pv-card${disease === d.code ? " on" : ""}`} onClick={() => url.set({ disease: d.code })}>
                  <b>{tr(d.name)}</b>
                  <span className="muted small">{d.medicines ? (d.medicines === 1 ? tr("1 medicine listed") : tr("{n} medicines listed", { n: d.medicines })) : tr("None listed yet")}</span>
                </button>
              ))}
            </div>
          </section>

          {pick && (
            <section aria-labelledby="frm-pv-s" style={{ marginTop: 20 }}>
              <h2 id="frm-pv-s" className="frm-step-h">
                <span>2</span> {tr("How serious")}
              </h2>
              <div className="seg3 frm-pv-sev" role="radiogroup" aria-labelledby="frm-pv-s">
                {SEV.map((s) => (
                  <button key={s.v} type="button" role="radio" aria-checked={severity === s.v} className={severity === s.v ? "on" : ""} onClick={() => url.set({ severity: severity === s.v ? null : s.v })}>
                    {tr(s.label)}
                  </button>
                ))}
              </div>
            </section>
          )}

          {pick && (
            <section aria-labelledby="frm-pv-m" style={{ marginTop: 20 }}>
              <h2 id="frm-pv-m" className="frm-step-h">
                <span>3</span> {tr("Medicines")}
              </h2>
              {data.exact === false && severity && (
                <div className="alert alert-info" style={{ marginBottom: 12 }}>
                  <Icon name="info" size={16} />
                  <span>{tr(severity === "H" ? "Nothing is listed for high-severity {name}, so every medicine for {name} is shown. Your vet will pick the right one." : severity === "M" ? "Nothing is listed for moderate-severity {name}, so every medicine for {name} is shown. Your vet will pick the right one." : "Nothing is listed for low-severity {name}, so every medicine for {name} is shown. Your vet will pick the right one.", { name: tr(pick.name) })}</span>
                </div>
              )}
              {data.medicines.length === 0 ? (
                <div className="card">
                  <EmptyState art="shieldleaf" title={tr("Nothing listed yet")} text={tr("The CowSync team hasn't added medicines for {name}. Your veterinarian can advise on treatment and prevention.", { name: tr(pick.name) })} />
                </div>
              ) : (
                <div className="frm-meds">
                  {data.medicines.map((m) => (
                    <article key={m.id} className="card frm-med">
                      <div className="frm-med-h">
                        {m.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={m.image_url} alt="" loading="lazy" />
                        ) : (
                          <span className="adm-thumb none tone-health" aria-hidden="true">
                            <Icon name="pill" size={18} />
                          </span>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <h3>{m.name}</h3>
                          <span className={`chip ${m.severity === "H" ? "chip-bad" : m.severity === "M" ? "chip-warn" : "chip-ok"}`}>{m.severity === "H" ? tr("For high severity") : m.severity === "M" ? tr("For moderate severity") : m.severity === "L" ? tr("For low severity") : tr("For any severity")}</span>
                        </div>
                      </div>
                      {m.description && <p>{m.description}</p>}
                      <dl>
                        {m.composition && (
                          <div>
                            <dt>{tr("Contains")}</dt>
                            <dd>{m.composition}</dd>
                          </div>
                        )}
                        {m.instructions && (
                          <div>
                            <dt>{tr("How it is given")}</dt>
                            <dd>{m.instructions}</dd>
                          </div>
                        )}
                        {m.benefits && (
                          <div>
                            <dt>{tr("Helps with")}</dt>
                            <dd>{m.benefits}</dd>
                          </div>
                        )}
                      </dl>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
          {!pick && (
            <div className="card" style={{ marginTop: 20 }}>
              <EmptyState art="shieldleaf" title={tr("Choose a disease")} text={tr("Pick one above to see the medicines CowSync lists for it, from mild cases to severe ones.")} />
            </div>
          )}
        </>
      )}
    </>
  );
}
