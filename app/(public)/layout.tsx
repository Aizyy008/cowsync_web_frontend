import { Inter, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import IntroSplash from "@/components/brand/IntroSplash";
import Motion from "@/components/public/Motion";
import IntroArt from "@/components/brand/IntroArt";
import "@/styles/public.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-manrope", display: "swap" });

/** Runs before paint: returning visitors never see the intro flash. */
const introGate = `try{if(localStorage.getItem('cs_intro_seen')==='1')document.documentElement.classList.add('intro-seen')}catch(e){}`;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`cs ${inter.variable} ${manrope.variable}`}>
      <script dangerouslySetInnerHTML={{ __html: introGate }} />
      <a href="#main" className="skip">Skip to content</a>
      <IntroSplash><IntroArt /></IntroSplash>
      {children}
      <Motion />
      <Toaster position="top-center" richColors closeButton />
    </div>
  );
}
