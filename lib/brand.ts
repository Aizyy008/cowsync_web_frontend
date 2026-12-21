/** What the CowSync name stands for, used in titles, descriptions and structured data. */
export const BRAND = "CowSync";
export const BRAND_FULL = "Cow Operations and Wellness System with Yield, Navigation and Care";
export const BRAND_TITLE = `${BRAND}: ${BRAND_FULL}`;
/** CowSync's own social profiles: the footer links and the structured data's sameAs. */
export const SOCIAL = [
  { id: "instagram", name: "Instagram", url: "https://www.instagram.com/cowsync.official" },
  { id: "linkedin", name: "LinkedIn", url: "https://www.linkedin.com/company/cowsync-pk" },
] as const;
export const BRAND_DESCRIPTION =
  `${BRAND} (${BRAND_FULL}) is a smart dairy farm platform for Pakistan: health collars, a phone app and a dashboard. ` +
  "Early health alerts, milk records, geofencing and a vet nearby.";
