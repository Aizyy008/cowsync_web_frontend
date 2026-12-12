import type { Metadata } from "next";
import Hero from "@/components/public/landing/Hero";
import { BlogTeaser, Bento, Cta, FaqSection, How, OnTheFarm, Pricing, StatsRow } from "@/components/public/landing/Sections";
import { FieldBg } from "@/components/public/art";
import SiteFooter from "@/components/public/SiteFooter";
import { getBlogs, getStats } from "@/lib/api/public";

export const metadata: Metadata = { alternates: { canonical: "/" },
  title: { absolute: "CowSync · Know before it shows" },
  description: "Smart collars, an app and a dashboard for dairy farms in Pakistan. Early health alerts, milk records, geofencing and a vet nearby.",
};

export const revalidate = 300;

export default async function Home() {
  const [stats, blogs] = await Promise.all([getStats(), getBlogs().catch(() => null)]);
  return (
    <main className="p3">
      <Hero />
      <div className="dk">
        <FieldBg h={5600} seed={4} />
        <div className="lay">
          <StatsRow stats={stats} />
          <Bento />
          <How />
          <OnTheFarm />
          <Pricing />
          <FaqSection />
          <BlogTeaser blogs={blogs} />
          <Cta />
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
