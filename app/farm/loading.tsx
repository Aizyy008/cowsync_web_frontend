import { cookies } from "next/headers";
import { LANG_COOKIE, parseLang } from "@/lib/i18n";
import { getT } from "@/lib/i18n/server";

export default async function Loading() {
  // Read the cookie here too: a loading screen can render before the layout has set the language.
  const t = getT(parseLang((await cookies()).get(LANG_COOKIE)?.value));
  return (
    <div role="status" aria-label={t("Loading")} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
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
