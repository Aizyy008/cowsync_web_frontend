/**
 * The first-visit intro drawing (Public-Intro board), rendered on the server.
 * Contours from a Gaussian field, a herd on the golden-angle spiral, a fence,
 * a tick ring and a heartbeat that runs flat into the logo.
 */
import { contours, dial, hrand, introBeat, levels, phyllo, terrain, wideFence, f1 } from "@/lib/illustration";

const W = 1440, H = 900, CX = 720, CY = 330;
const HILLS: [number, number, number, number][] = [[300, 260, 1.1, 210], [1150, 640, 1.2, 230], [1180, 170, 0.8, 150], [260, 760, 0.9, 170], [CX, CY, 0.7, 260]];

export default function IntroArt() {
  const lines = contours(terrain(HILLS), W, H, levels(11, 0.12, 0.1), 16);
  const herd = phyllo(CX, CY, 60, 22, 0.52).map(([x, y], k) => ({ x, y, k })).filter(({ x, y }) => (x - CX) ** 2 + ((y - CY) / 0.75) ** 2 >= 92 ** 2);
  const ring = dial(CX, CY, 80, 144, 12);
  return (
    <svg className="ic-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="icg" cx="50%" cy="42%" r="60%">
          <stop offset="0" stopColor="#0B5A41" />
          <stop offset=".55" stopColor="#033726" />
          <stop offset="1" stopColor="#011F16" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#icg)" />
      <g>
        {lines.map((l, k) => (
          <path key={k} className={`ic-c${k % 4 === 0 ? " mj" : ""}`} pathLength={1} d={l.d} style={{ animationDelay: `${(0.05 + 0.9 * hrand(k, 21)).toFixed(2)}s` }} />
        ))}
      </g>
      <path className="ic-fence" pathLength={1} d={wideFence(CX, CY, 250, 122)} />
      <g>
        {herd.map(({ x, y, k }) => (
          <circle key={k} className="ic-cow" cx={f1(x)} cy={f1(y)} r={f1(3 + 1.3 * hrand(k, 9))} style={{ animationDelay: `${(0.9 + k * 0.035).toFixed(2)}s` }} />
        ))}
      </g>
      <g className="ic-ring">
        <circle cx={CX} cy={CY} r={80} fill="none" stroke="rgba(214,240,226,.35)" strokeWidth={1} />
        <path d={ring.d} stroke="rgba(214,240,226,.35)" strokeWidth={1} />
      </g>
      <path className="ic-ecg" pathLength={1} d={introBeat(W, CX, CY, 110, 4)} />
      <circle className="ic-ping" cx={CX} cy={CY} r={64} />
    </svg>
  );
}
