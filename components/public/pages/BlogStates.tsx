import Link from "next/link";
import { Icon } from "../Icon";
import { getHref, getT } from "@/lib/i18n/server";

export function BlogError() {
  const t = getT();
  const href = getHref();
  return (
    <div className="tile state" role="alert">
      <span className="ill"><Icon name="wifioff" size={28} /></span>
      <h2>{t("We can’t load the articles right now")}</h2>
      <p>{t("The blog server didn’t answer. Check your connection, or try again in a minute.")}</p>
      <Link className="btn btn-hay" href={href("/blog")}>{t("Try again")}</Link>
    </div>
  );
}

export function BlogEmpty() {
  const t = getT();
  const href = getHref();
  return (
    <div className="tile state">
      <span className="ill"><Icon name="file" size={28} /></span>
      <h2>{t("No articles yet")}</h2>
      <p>{t("Our first guides from vets and farmers are on the way.")}</p>
      <Link className="btn btn-secondary" href={href("/contact")}>{t("Suggest a topic")}</Link>
    </div>
  );
}
