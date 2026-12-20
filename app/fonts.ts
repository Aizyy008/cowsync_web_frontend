import localFont from "next/font/local";

// Fonts are self-hosted from the @fontsource-variable packages (SIL Open Font License),
// so builds never depend on downloading from Google Fonts. Latin plus Latin Extended.

export const inter = localFont({
  src: [
    { path: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const manrope = localFont({
  src: [
    { path: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2", weight: "200 800", style: "normal" },
    { path: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-ext-wght-normal.woff2", weight: "200 800", style: "normal" },
  ],
  variable: "--font-manrope",
  display: "swap",
});

export const dmSans = localFont({
  src: [
    { path: "../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2", weight: "100 1000", style: "normal" },
    { path: "../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-ext-wght-normal.woff2", weight: "100 1000", style: "normal" },
  ],
  display: "swap",
});

// Urdu: Noto Naskh Arabic for text and controls (clear at small sizes), Noto Nastaliq Urdu for large public
// headings (the script Urdu readers expect in print). Arabic-script subset only, so Latin text in Urdu pages
// (CowSync, numbers, codes) falls through to Inter. Not preloaded: a browser downloads them only when Urdu
// text is on screen, so English pages never pay for them.
export const naskh = localFont({
  src: [
    { path: "../node_modules/@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../node_modules/@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-naskh",
  display: "swap",
  preload: false,
});

export const nastaliq = localFont({
  src: [
    { path: "../node_modules/@fontsource/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../node_modules/@fontsource/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-nastaliq",
  display: "swap",
  preload: false,
});
