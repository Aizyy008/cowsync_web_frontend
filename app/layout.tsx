import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import clsx from "clsx";
import { SITE_URL } from "@/lib/env";

const dmSans = DM_Sans({ subsets: ["latin"] });


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "CowSync · Know before it shows", template: "%s · CowSync" },
  description: "Smart collars, an app and a dashboard for dairy farms in Pakistan. Early health alerts, milk records, geofencing and vets nearby.",
  applicationName: "CowSync",
  openGraph: {
    type: "website",
    siteName: "CowSync",
    title: "CowSync · Know before it shows",
    description: "Early health alerts, milk records and geofencing for dairy farms.",
    images: [{ url: "/brand/dashboard.webp", width: 1440, height: 880, alt: "The CowSync farmer dashboard" }],
  },
  robots: { index: true, follow: true },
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
