import Link from "next/link";
import { Icon } from "../Icon";

export function BlogError() {
  return (
    <div className="tile state" role="alert">
      <span className="ill"><Icon name="wifioff" size={28} /></span>
      <h2>We can’t load the articles right now</h2>
      <p>The blog server didn’t answer. Check your connection, or try again in a minute.</p>
      <Link className="btn btn-hay" href="/blog">Try again</Link>
    </div>
  );
}

export function BlogEmpty() {
  return (
    <div className="tile state">
      <span className="ill"><Icon name="file" size={28} /></span>
      <h2>No articles yet</h2>
      <p>Our first guides from vets and farmers are on the way.</p>
      <Link className="btn btn-secondary" href="/contact">Suggest a topic</Link>
    </div>
  );
}
