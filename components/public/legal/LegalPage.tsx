import ScrollProgress from "../ScrollProgress";
import Link from "next/link";
import PageHero from "@/components/public/PageHero";
import SiteFooter from "@/components/public/SiteFooter";
import { FieldBg } from "@/components/public/art";
import { Icon } from "@/components/public/Icon";
import { DOCS, EFFECTIVE, type Block, type DocKey } from "@/lib/legal";
import PrintButton from "./PrintButton";

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, k) => {
        if ("p" in b) return <p key={k} className="lg-p">{b.p}</p>;
        if ("ul" in b)
          return (
            <ul key={k} className="lg-ul">
              {b.ul.map((it, j) => (typeof it === "string" ? <li key={j}>{it}</li> : <li key={j}><b>{it[0]}</b>: {it[1]}</li>))}
            </ul>
          );
        return (
          <div key={k} className="tile lg-table">
            <table>
              <thead><tr>{b.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>{b.table.rows.map((r) => <tr key={r[0]}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody>
            </table>
          </div>
        );
      })}
    </>
  );
}

export default function LegalPage({ doc }: { doc: DocKey }) {
  const d = DOCS[doc];
  const toc = [...(d.tiles ? [{ id: "overview", title: "Overview" }] : []), ...d.sections];
  return (
    <main className="p3">
      <ScrollProgress />
      <PageHero kicker="Legal" title="Privacy, terms and security" sub="What we collect, the rules for using CowSync, and how we keep your farm safe. Each document starts with a summary in plain words." seed={12} h={400} />
      <div className="dk">
        <FieldBg h={4200} seed={13} every={560} />
        <div className="lay">
          <div className="wrap bento start lg-wrap">
            <aside className="span3 lg-rail">
              <nav aria-label="Legal documents" className="lg-docs">
                {Object.values(DOCS).map((x) => (
                  <Link key={x.key} href={x.href} className={`legaldoc${x.key === doc ? " on" : ""}`} aria-current={x.key === doc ? "page" : undefined}>
                    <Icon name={x.icon} size={18} />
                    <span><b>{x.title}</b><span>{x.blurb}</span></span>
                  </Link>
                ))}
              </nav>
              <div className="lg-toc-wrap">
                <span className="kicker">On this page</span>
                <nav aria-label="Sections" className="toc">
                  {toc.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}
                </nav>
              </div>
              <div className="tile lg-help">
                <b>Questions about your data?</b>
                <p>A person reads every message and replies.</p>
                {/* Not "Contact us": that is also a section name in the contents list beside it. */}
                <Link className="btn btn-secondary btn-sm" href="/contact">Write to the team</Link>
              </div>
            </aside>
            <article className="lg-main" aria-labelledby="lg-title">
              <div className="alert lg-note" role="note">
                <Icon name="alert" size={18} />
                <div><b>Draft for legal review</b><p>Written from how CowSync really handles data. Retention periods and other time limits are proposals until a lawyer has reviewed this page.</p></div>
              </div>
              <div className="lg-head" id="overview">
                <div>
                  <span className="kicker">Effective {EFFECTIVE} · {d.label}</span>
                  <h2 className="h2-3 lg-title" id="lg-title">{d.title}</h2>
                </div>
                <PrintButton />
              </div>
              <div className="tile lg-sum">
                <span className="kicker">In plain words</span>
                <ul>{d.summary.map((t) => <li key={t}><Icon name="check" size={16} />{t}</li>)}</ul>
              </div>
              {d.tiles && (
                <div className="bento">
                  {d.tiles.map(([i, tone, h, items]) => (
                    <div key={h} className="tile span4 lg-tile">
                      <span className={`thumb tone-${tone} th40`}><Icon name={i} size={19} /></span>
                      <h3>{h}</h3>
                      <ul>{items.map((t) => <li key={t}><Icon name="check" size={14} />{t}</li>)}</ul>
                    </div>
                  ))}
                </div>
              )}
              {d.sections.map((s, k) => (
                <section key={s.id} id={s.id} className="lg-sec">
                  <h2><span className="num">{String(k + 1).padStart(2, "0")}</span>{s.title}</h2>
                  <Blocks blocks={s.blocks} />
                </section>
              ))}
            </article>
          </div>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
