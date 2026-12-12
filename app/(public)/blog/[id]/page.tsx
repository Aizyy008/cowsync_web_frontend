import ScrollProgress from "@/components/public/ScrollProgress";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ecg, levels } from "@/lib/illustration";
import SiteFooter from "@/components/public/SiteFooter";
import SiteHeader from "@/components/public/SiteHeader";
import { FieldBg, Topo } from "@/components/public/art";
import { Icon } from "@/components/public/Icon";
import { BlogCover } from "@/components/public/landing/Sections";
import { BlogError } from "@/components/public/pages/BlogStates";
import ShareButtons from "@/components/public/pages/ShareButtons";
import { formatDate, getBlog, getBlogs, readMinutes, type Blog } from "@/lib/api/public";

export const revalidate = 300;

const idOf = (raw: string) => (/^\d{1,9}$/.test(raw) ? Number(raw) : null);

// Next 14 form: export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const params = await props.params; // Next 15: params are a Promise
  const id = idOf(params.id);
  const b = id === null ? null : await getBlog(id).catch(() => null);
  // return b ? { title: b.title, description: b.description.slice(0, 160) } : { title: "Article" };
  return b
    ? { title: b.title, description: b.description.slice(0, 160), alternates: { canonical: `/blog/${b.sr_no}` } }
    : { title: "Article" };
}

const paras = (t: string) => t.split(/\n\s*\n|\r\n\s*\r\n/).map((p) => p.trim()).filter(Boolean);

// Next 14 form: export default async function ArticlePage({ params }: { params: { id: string } }) {
export default async function ArticlePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const id = idOf(params.id);
  if (id === null) notFound();
  let blog: Blog | null = null;
  let failed = false;
  try {
    blog = await getBlog(id);
  } catch {
    failed = true;
  }
  if (!failed && !blog) notFound();
  const related = blog ? ((await getBlogs().catch(() => [])) as Blog[]).filter((b) => b.sr_no !== blog!.sr_no).slice(0, 3) : [];

  return (
    <main className="p3">
      <ScrollProgress />
      <section className="phero reader-top">
        <Topo w={1440} h={120} hills={[[1300, 60, 1, 120]]} levels={levels(8, 0.1, 0.1)} />
        <div className="phero-in"><SiteHeader /></div>
      </section>
      <div className="dk">
        <FieldBg h={2600} seed={5} every={520} />
        <div className="lay">
          {failed || !blog ? (
            <div className="wrap blog-list"><BlogError /></div>
          ) : (
            <article>
              <header id="main" className="wrap reader-head">
                <div className="bento center">
                  <div className="span7 reader-intro">
                    <Link className="btn btn-ghost btn-sm back" href="/blog"><Icon name="left" size={16} />All articles</Link>
                    <h1 className="reader-title">{blog.title}</h1>
                    {blog.description && <p className="reader-lead">{blog.description}</p>}
                    <span className="reader-meta"><Icon name="calendar" size={14} />{formatDate(blog.date)} · {readMinutes(blog)} min read</span>
                  </div>
                  <div className="span5"><BlogCover blog={blog} className="reader-img" /></div>
                </div>
              </header>
              <div className="wrap reader-body">
                <div className="bento start">
                  <aside className="span3 reader-side">
                    {blog.sections.length > 1 && (
                      <>
                        <span className="kicker">On this page</span>
                        <nav aria-label="Article sections" className="toc">
                          {blog.sections.map((s, k) => s.heading && <a key={k} href={`#s${k + 1}`}>{s.heading}</a>)}
                        </nav>
                      </>
                    )}
                    <ShareButtons title={blog.title} />
                  </aside>
                  <div className="span6 reader-text">
                    {blog.sections.length === 0 && paras(blog.description).map((p, k) => <p key={k}>{p}</p>)}
                    {blog.sections.map((s, k) => (
                      <section key={k} id={`s${k + 1}`}>
                        {s.heading && <h2>{s.heading}</h2>}
                        {paras(s.content).map((p, j) => <p key={j}>{p}</p>)}
                      </section>
                    ))}
                    <div className="reader-foot">
                      <span>General guidance, not a diagnosis. Ask your vet about your herd.</span>
                      <ShareButtons title={blog.title} />
                    </div>
                  </div>
                  <aside className="span3 reader-side">
                    <div className="tile glow rail-cta">
                      <span className="kicker">With CowSync</span>
                      <b>Get the warning before a cow looks unwell</b>
                      <svg viewBox="0 0 220 60" width="100%" aria-hidden="true"><path d={ecg(220, 60, 2, 40, 30)} fill="none" stroke="#7FD1AE" strokeWidth={2} /></svg>
                      <Link className="btn btn-hay btn-block" href="/signup">Start free</Link>
                    </div>
                  </aside>
                </div>
              </div>
              {related.length > 0 && (
                <section className="wrap reader-more" aria-labelledby="more-h">
                  <div className="sh"><div><span className="kicker">Keep reading</span><h2 className="h2-3 more-h" id="more-h">More from the field</h2></div></div>
                  <div className="bento">
                    {related.map((b, i) => (
                      <Link key={b.sr_no} href={`/blog/${b.sr_no}`} className="tile span4 post-card">
                        <BlogCover blog={b} seed={i + 1} />
                        <span className="post-meta">{formatDate(b.date)} · {readMinutes(b)} min read</span>
                        <h3>{b.title}</h3>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </article>
          )}
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
