"use client";
import Lottie, { type LottieRefCurrentProps } from "lottie-react";
import { useEffect, useRef, useState } from "react";
import animationData from "../lottie/message-sent.json";

/**
 * Confirmation tick for the contact form (the Nestly app's success animation, recoloured to the CowSync palette).
 * Loops while visible. With reduced motion it shows the finished tick and does not move.
 */
export default function MessageSentAnimation() {
  const ref = useRef<LottieRefCurrentProps>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    if (still) a.goToAndStop(Math.max(0, (a.getDuration(true) || 1) - 1), true);
    else a.play();
  }, [still]);

  return (
    <Lottie
      lottieRef={ref}
      animationData={animationData}
      loop
      autoplay={!still}
      onDOMLoaded={() => still && ref.current?.goToAndStop(Math.max(0, (ref.current.getDuration(true) || 1) - 1), true)}
      rendererSettings={{ preserveAspectRatio: "xMidYMid meet" }}
      aria-hidden="true"
      className="sent-anim"
    />
  );
}
