import type { Metadata, Viewport } from "next";
import { dmSans } from "@/app/fonts";
import "./globals.css";
import clsx from "clsx";
import { GOOGLE_SITE_VERIFICATION, SITE_URL } from "@/lib/env";
import { BRAND, BRAND_DESCRIPTION, BRAND_TITLE } from "@/lib/brand";



export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // title: { default: "CowSync · Know before it shows", template: "%s · CowSync" },
  // description: "Smart collars, an app and a dashboard for dairy farms in Pakistan. Early health alerts, milk records, geofencing and vets nearby.",
  title: { default: BRAND_TITLE, template: `%s · ${BRAND}` },
  description: BRAND_DESCRIPTION,
  applicationName: BRAND,
  openGraph: {
    type: "website",
    siteName: "CowSync",
    title: "CowSync · Know before it shows",
    description: "Early health alerts, milk records and geofencing for dairy farms.",
    images: [{ url: "/brand/dashboard.webp", width: 1440, height: 880, alt: "The CowSync farmer dashboard" }],
  },
  twitter: { card: "summary_large_image", title: BRAND_TITLE, description: "Early health alerts, milk records and geofencing for dairy farms.", images: ["/brand/dashboard.webp"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  ...(GOOGLE_SITE_VERIFICATION ? { verification: { google: GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = { themeColor: "#022C20" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* The workspace pages keep their existing font and background; the public site sets its own inside .cs */}
      <body className={clsx(dmSans.className, "antialiased bg-[#EAEEFE]")}>{children}</body>
    </html>
  );
}
