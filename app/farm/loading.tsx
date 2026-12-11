export default function Loading() {
  return (
    <div role="status" aria-label="Loading" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="sk" style={{ height: 38, width: 260 }} />
      <div className="grid g4">
        {[0, 1, 2, 3].map((k) => (
          <div key={k} className="card sk adm-statsk" />
        ))}
      </div>
      <div className="card sk" style={{ height: 320 }} />
    </div>
  );
}
