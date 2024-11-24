/* eslint-disable react/jsx-key */
"use client";
import CheckIcon from "@/assets/landingPageAssests/check.svg";
import { twMerge } from "tailwind-merge";
import {motion,useScroll,useTransform} from "framer-motion";

const pricingTiers = [
  {
    title: "Free",
    monthlyPrice: 0,
    buttonText: "Get started for free",
    popular: false,
    inverse: false,
    features: [
      "Up to 5 cows Iot devices Integration",
      "1 Farm only",
      "2GB storage",
      "Free 1 Week Traning",
      "Basic support",
    ],
  },
  {
    title: "Pro",
    monthlyPrice: 150,
    buttonText: "Sign up now",
    popular: true,
    inverse: true,
    features: [
      "Up to 45 cows Iot devices Integration",
      "5 Farms Only",
      "50GB storage",
      "Free 3 months training",
      "Priority support",
      "Advanced Geofencing features",
      "Mobile features unlocked",
    ],
  },
  {
    title: "Business",
    monthlyPrice: 320,
    buttonText: "Sign up now",
    popular: false,
    inverse: false,
    features: [
      "Up to 100 cows Iot devices Integration",
      "Unlimited farms",
      "200GB storage",
      "Free training for 6 months",
      "Dedicated account manager",
      "Custom chnages and IOT integrations",
      "Advanced analytics",
      "Export capabilities",
      "Advance Support",
      "Advanced security features and All mobile services",
    ],
  },
];

import React, { useRef } from "react";
import Link from "next/link";

const Pricing = () => {
  const sectionRef = useRef(null);
    const { scrollYProgress } = useScroll({
      target: sectionRef,
      offset: ["start end", "end start"],
    });
    
  return (
    <section id="pricing" ref={sectionRef} className="py-24 bg-white">
      <div className="container ">
        <div className="max-w-[540px] mx-auto">
          <h2 className="text-center text-3xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text    md:text-[54px] md:leading-[60px]">
            Pricing
          </h2>

          <p className="text-center text-[22px] leading-[30px] tracking-tighter text-[#010D3E] mt-5">
            Free Forever, Upgrade for unlimited tasks,better security and
            exclusive features
          </p>
        </div>
        <div className="flex flex-col gap-6 items-center mt-10 lg:flex-row lg:items-end lg:justify-center ">
          {pricingTiers.map(
            ({
              title,
              monthlyPrice,
              buttonText,
              popular,
              inverse,
              features,
            }) => (
              <div
                className={twMerge(
                  " card",
                  inverse === true && "border-black bg-black text-white "
                )}
              >
                <div className="flex justify-between">
                  <h3
                    className={twMerge(
                      "text-lg font-bold text-black/50",
                      inverse === true && "text-white/60"
                    )}
                  >
                    {title}
                  </h3>
                  {popular === true && (
                    <div className="inline-flex text-sm px-4 py-1.5 rounded-xl border border-white/20 ">
                      <motion.span
                      animate={{
                        backgroundPositionX: "100%",
                      }}
                      transition={{ 
                        repeat:Infinity,
                        repeatType: 'loop',
                        duration: 1,
                        ease:'linear',
                       }}
                      className=" bg-[linear-gradient(to_right,#DD7DDF,#E1CD86,#BBCB92,#71C2EF,#3BFFFF,#DD7DDF,#E1CD86,#BBCB92,#71C2EF,#3BFFFF)] [background-size:200%] text-transparent bg-clip-text font-medium">
                        Popular
                      </motion.span>
                    </div>
                  )}
                </div>
                <div className="flex items-baseline gap-1 mt-[30px]">
                  <span className="text-4xl font-bold tracking-tighter leading-none">
                    Rs {monthlyPrice}k
                  </span>
                  <span className={twMerge("font-bold text-black/50 tracking-tight", inverse === true &&"text-white/50")}>
                    /month
                  </span>
                </div>
                <Link
        href="../Signup"
        className="text-gray-800 hover:bg-gray-200 hover:text-gray-900 transition duration-500 ease-in-out ml-2"
      >
        <button
          className={twMerge(
            "btn btn-primary w-full mt-[30px]",
            inverse === true && "bg-white text-black"
          )}
        >
          {buttonText}
        </button>
      </Link>
                <ul className="flex flex-col gap-5 mt-8">
                  {features.map((feature) => (
                    <li className="text-sm flex items-center gap-4">
                      <CheckIcon className="h-6 w-6" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
