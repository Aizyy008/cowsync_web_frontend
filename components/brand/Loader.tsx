/**
 * Branded seal loader (Brand-Loader board): still logo seal, a slow tick ring,
 * a quicker arc, four points that light in turn, and the heartbeat line.
 */
const DOTS: [number, number, number][] = [[100, 4, 0], [196, 100, 0.6], [100, 196, 1.2], [4, 100, 1.8]];

export function Seal({ dark = true, size = 200 }: { dark?: boolean; size?: number }) {
  const line = dark ? "#9FD3BC" : "#0F7A55";
  return (
    <div className="cs-loader" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <circle className="cs-ring" cx="100" cy="100" r="96" stroke={line} strokeOpacity=".35" />
        <g className="cs-ticks" stroke={line} strokeOpacity=".45" strokeWidth="1">
          {Array.from({ length: 48 }, (_, i) => (
            <line key={i} x1="100" y1="10" x2="100" y2={i % 4 ? 15 : 18} transform={`rotate(${i * 7.5} 100 100)`} />
          ))}
        </g>
        <circle className="cs-arc cs-ring" cx="100" cy="100" r="76" stroke={line} strokeWidth="2" strokeLinecap="round" strokeDasharray="70 408" />
        <circle className="cs-ring" cx="100" cy="100" r="76" stroke={line} strokeOpacity=".18" />
        {DOTS.map(([x, y, d]) => (
          <circle key={`${x}-${y}`} className="cs-dot" cx={x} cy={y} r="3" fill={line} style={{ animationDelay: `${d}s` }} />
        ))}
      </svg>
      <div className="seal">
        <img src="/brand/logo.svg" alt="" />
      </div>
    </div>
  );
}

export function Pulse({ color }: { color: string }) {
  return (
    <svg width="120" height="24" viewBox="0 0 120 24" aria-hidden="true">
      <path className="cs-pulse" d="M2 12h40l6-8 8 16 6-14 4 6h52" stroke={color} />
    </svg>
  );
}

/** Full-screen route loader. */
export default function Loader({ label = "Loading…", dark = false }: { label?: string; dark?: boolean }) {
  return (
    <div className={`cs cs-screen${dark ? " dark" : ""}`} role="status" aria-live="polite">
      <Seal dark={dark} size={168} />
      <span className="cs-word">CowSync</span>
      <Pulse color={dark ? "#9FD3BC" : "#0F7A55"} />
      <span className="cs-label">{label}</span>
    </div>
  );
}
