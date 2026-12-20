import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/public/PageHero";
import SiteFooter from "@/components/public/SiteFooter";
import { FieldBg } from "@/components/public/art";
import { Icon } from "@/components/public/Icon";
import { BlogCover } from "@/components/public/landing/Sections";
import { BlogEmpty, BlogError } from "@/components/public/pages/BlogStates";
import { formatDate, getBlogs, readMinutes, type Blog } from "@/lib/api/public";
import { i18nMeta } from "@/lib/i18n/meta";
import { getHref, getLang, getT } from "@/lib/i18n/server";

// export const metadata: Metadata = { alternates: { canonical: "/blog" }, title: "Blog", description: "Practical guides on herd health, milk and farm technology." };
export const metadata: Metadata = i18nMeta("en", "/blog", { title: "Blog", description: "Practical guides on herd health, milk and farm technology." });
export const revalidate = 300;

export default async function BlogPage() {
  const t = getT();
  const lang = getLang();
  const href = getHref(lang);
  let blogs: Blog[] | null = null;
  try {
    blogs = await getBlogs();
  } catch {
    blogs = null;
  }
  const [first, ...rest] = blogs || [];
  return (
    <main className="p3">
      <PageHero kicker={t("Field notes")} title={t("Caring for your herd, one guide at a time")} sub={t("Practical articles on health, milk and farm technology.")} seed={4} h={420} />
      <div className="dk">
        <FieldBg h={2600} seed={5} every={520} />
        <div className="lay">
          <div className="wrap blog-list">
            {blogs === null ? (
              <BlogError />
            ) : !first ? (
              <BlogEmpty />
            ) : (
              <>
                <Link href={href(`/blog/${first.sr_no}`)} className="tile glow featured">
                  <BlogCover blog={first} className="featured-img" />
                  <div className="featured-tx">
                    <div className="featured-top">
                      <span className="chip plain chip-gold">{t("Latest")}</span>
                      {/* Posts are written in English. */}
                      <h2 lang="en" dir="ltr">{first.title}</h2>
                      {first.description && <p lang="en" dir="ltr">{first.description}</p>}
                    </div>
                    <div className="featured-foot">
                      <span className="grow">
                        <b>{formatDate(first.date, lang)}</b>
                        <span>{t("{n} min read", { n: readMinutes(first) })}</span>
                      </span>
                      <span className="btn btn-hay">{t("Read article")}<Icon name="right" size={16} /></span>
                    </div>
                  </div>
                </Link>
                {rest.length > 0 && (
                  <div className="bento">
                    {rest.map((b, i) => (
                      <Link key={b.sr_no} href={href(`/blog/${b.sr_no}`)} className={`tile post-card ${i >= rest.length - (rest.length % 3 === 2 ? 2 : 0) ? "span6" : "span4"}`}>
                        <BlogCover blog={b} seed={i + 1} />
                        <span className="post-meta">{formatDate(b.date, lang)} · {t("{n} min read", { n: readMinutes(b) })}</span>
                        <h3 lang="en" dir="ltr">{b.title}</h3>
                        {b.description && <p className="post-desc" lang="en" dir="ltr">{b.description}</p>}
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
