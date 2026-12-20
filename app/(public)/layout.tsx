import { inter, manrope, naskh, nastaliq } from "@/app/fonts";
// import { Toaster } from "sonner"; (now inside PublicRoot, which sets its direction)
import PublicRoot from "@/components/i18n/PublicRoot";
import IntroSplash from "@/components/brand/IntroSplash";
import Motion from "@/components/public/Motion";
import IntroArt from "@/components/brand/IntroArt";
import PausedBar from "@/components/public/PausedBar";
import "@/styles/public.css";
import "@/styles/launch.css";
import "@/styles/urdu.css";


/** Runs before paint: returning visitors never see the intro flash. */
const introGate = `try{if(localStorage.getItem('cs_intro_seen')==='1')document.documentElement.classList.add('intro-seen')}catch(e){}`;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    // <div className={`cs ${inter.variable} ${manrope.variable}`}>
    // Language and direction come from the URL (/ur/... is Urdu); PublicRoot also holds the skip link and toaster.
    <PublicRoot className={`cs ${inter.variable} ${manrope.variable} ${naskh.variable} ${nastaliq.variable}`}>
      <script dangerouslySetInnerHTML={{ __html: introGate }} />
      {/* <a href="#main" className="skip">Skip to content</a> */}
      <PausedBar />
      <IntroSplash><IntroArt /></IntroSplash>
      {children}
      <Motion />
      {/* <Toaster position="top-center" richColors closeButton /> */}
    </PublicRoot>
  );
}
