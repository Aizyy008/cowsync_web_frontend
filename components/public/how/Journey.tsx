import { Icon } from "../Icon";
import { getT } from "@/lib/i18n/server";

export type Step = { title: string; text: string; art: React.ReactNode; tag?: string };

/** One person's path through CowSync: a portrait tile on the left, numbered steps on a rail. */
export default function Journey({ id, kicker, title, where, intro, facts, portrait, steps }: {
  id: string;
  kicker: string;
  title: React.ReactNode;
  where: { icon: string; label: string }[];
  intro: string;
  facts: string[];
  portrait: React.ReactNode;
  steps: Step[];
}) {
  const t = getT();
  return (
    <section id={id} className="wrap sec jr" aria-labelledby={`${id}-h`}>
      <div className="sh">
        <div>
          <span className="kicker">{kicker}</span>
          <h2 className="h2-3" id={`${id}-h`}>{title}</h2>
        </div>
        <ul className="jr-where" aria-label={t("Where this happens")}>
          {where.map((w) => (
            <li key={w.label}><Icon name={w.icon} size={16} />{t(w.label)}</li>
          ))}
        </ul>
      </div>
      <div className="bento">
        <aside className="tile glow span5 jr-intro" data-m="left">
          <div className="jr-art">{portrait}</div>
          <p className="jr-lead">{intro}</p>
          <ul className="jr-facts">
            {facts.map((f) => <li key={f}><Icon name="check" size={16} />{f}</li>)}
          </ul>
        </aside>
        <ol className="span7 jr-steps">
          {steps.map((s, k) => (
            <li key={s.title} className="jstep">
              <span className="jnum" aria-hidden="true">{k + 1}</span>
              <div className="tile jcard">
                <div className="jtx">
                  <h3><span className="sr">{t("Step {n}:", { n: k + 1 })} </span>{s.title}</h3>
                  <p>{s.text}</p>
                  {s.tag && <span className="jtag">{s.tag}</span>}
                </div>
                <div className="jviz">{s.art}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
