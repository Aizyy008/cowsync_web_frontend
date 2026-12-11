import { hrand, levels } from "@/lib/illustration";
import { Sparks, Topo } from "./art";
import SiteHeader from "./SiteHeader";

/** Dark hero used by inner pages: contour field, motes, header, kicker, title. */
export default function PageHero({ kicker, title, sub, seed = 2, h = 520, children }: { kicker: string; title: React.ReactNode; sub?: React.ReactNode; seed?: number; h?: number; children?: React.ReactNode }) {
  const hills: [number, number, number, number][] = [
    [160 + 80 * hrand(seed, 1), 300, 1.0, 150],
    [1260, 220 + 80 * hrand(seed, 2), 1.1, 170],
    [720, 760, 0.8, 260],
  ];
  return (
    <section className="phero" style={{ minHeight: h }}>
      <Topo w={1440} h={h} hills={hills} levels={levels(13)} px={0.12} />
      <Sparks n={16} seed={seed} />
      <div className="phero-in">
        <SiteHeader />
        <div id="main" className="wrap phero-copy">
          <span className="kicker on-dark">{kicker}</span>
          <h1 className="display3 phero-title">{title}</h1>
          {sub && <p className="lead3 phero-sub">{sub}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
