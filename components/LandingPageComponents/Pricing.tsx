/* eslint-disable react/jsx-key */
"use client";
import CheckIcon from "@/assets/landingPageAssests/check.svg";
import { twMerge } from "tailwind-merge";
import React, { useRef, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { motion, useScroll } from "framer-motion";

// Initialize Stripe
// const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
//   ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
//   : Promise.reject(new Error("Stripe publishable key is not defined"));


const stripePromise = loadStripe("pk_test_51NfMq9ETcs6o0I1ya7eoqi8daTTKIVH4Nmzfwfm3oPPn91QJtFkHlmeHdy0e3LgekktajmeYKxlRxMf01swIbZo600B3c3CpgG");

// Pricing tiers
const pricingTiers = [
  {
    title: "Basic",
    monthlyPrice: 0,
    buttonText: "Get started for free",
    popular: false,
    inverse: false,
    features: [
      "Only 1 Device for a Cow",
      "Temperature, Humidity & Gyroscope Sensors",
      "Limited Storage capacity",
      "Free 1 Week Training",
      "Basic support",
    ],
  },
  {
    title: "Standard",
    monthlyPrice: 20,
    buttonText: "Subscribe now",
    popular: true,
    inverse: true,
    features: [
      "Up to 50 cows IOT devices Integration",
      "Temperature, Humidity & Gyroscope Sensors",
      "GPS Sensor with real-time cow location tracking",
      "Limited Storage but can be exceeded",
      "Free 3 months training",
      "Advanced Geofencing features",
      "Priority support",
      "Disease detection feature using image processing",
    ],
  },
  {
    title: "Business",
    monthlyPrice: 50,
    buttonText: "Subscribe now",
    popular: true,
    inverse: true,
    features: [
      "Up to 100 cows IOT devices Integration",
      "All sensors with advanced GPS and geofencing",
      "Unlimited storage",
      "Free training for 6 months",
      "Custom changes and IOT integrations",
      "Advanced analytics",
      "Export capabilities",
      "Advance Support",
      "Advanced security and all mobile services",
    ],
  },
];

const Pricing = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [loadingState, setLoadingState] = useState<{ [key: string]: boolean }>({});
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Handle Stripe Checkout
  const handleCheckout = async (priceId: string) => {
    console.log(`Check: ${priceId}`);
    try {
      const stripe = await stripePromise;

      if (!stripe) {
        console.log("stripe")
        throw new Error("Stripe.js failed to load.");
      }
      // Disable the button during the request
      setLoadingState((prevState) => ({
        ...prevState,
        [priceId]: true,
      }));

      // Send request to the backend to create a checkout session`  
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        //   "Authorization": `Bearer ***REMOVED***`
        // },
        },
        body: JSON.stringify({ priceId }),
      });
      console.log("res", response);
      if (!response.ok) {
        throw new Error("Failed to create Stripe checkout session.");
      }

      const { id: sessionId } = await response.json();

      // Redirect to Stripe Checkout
      const { error } = await stripe.redirectToCheckout({
        sessionId,
      });

      if (error) {
        console.error("Stripe Checkout Error:", error.message);
      }
    } catch (error) {
      console.error("Error during checkout:", error);
    }
    finally {
      // Re-enable the button after request completes (success or failure)
      setLoadingState((prevState) => ({
        ...prevState,
        [priceId]: false,
      }));
    }
  };

  return (
    <section id="pricing" ref={sectionRef} className="py-24 bg-white">
      <div className="container">
        <div className="max-w-[540px] mx-auto">
          <h2 className="text-center text-3xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text md:text-[54px] md:leading-[60px]">
            Pricing
          </h2>
          <p className="text-center text-[22px] leading-[30px] tracking-tighter text-[#010D3E] mt-5">
            Free Forever, Upgrade for unlimited tasks, better security, and
            exclusive features
          </p>
        </div>
        <div className="flex flex-col gap-6 items-center mt-10 lg:flex-row lg:items-end lg:justify-center">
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
                key={title}
                className={twMerge(
                  "card",
                  inverse && "border-black bg-black text-white"
                )}
              >
                <div className="flex justify-between">
                  <h3
                    className={twMerge(
                      "text-lg font-bold text-black/50",
                      inverse && "text-white/60"
                    )}
                  >
                    {title}
                  </h3>
                  {popular && (
                    <div className="inline-flex text-sm px-4 py-1.5 rounded-xl border border-white/20">
                      <motion.span
                        animate={{ backgroundPositionX: "100%" }}
                        transition={{
                          repeat: Infinity,
                          repeatType: "loop",
                          duration: 1,
                          ease: "linear",
                        }}
                        className="bg-[linear-gradient(to_right,#DD7DDF,#E1CD86,#BBCB92,#71C2EF,#3BFFFF,#DD7DDF,#E1CD86,#BBCB92,#71C2EF,#3BFFFF)] [background-size:200%] text-transparent bg-clip-text font-medium"
                      >
                        Popular
                      </motion.span>
                    </div>
                  )}
                </div>
                <div className="flex items-baseline gap-1 mt-[30px]">
                  <span className="text-4xl font-bold tracking-tighter leading-none">
                    Rs {monthlyPrice}k
                  </span>
                  <span
                    className={twMerge(
                      "font-bold text-black/50 tracking-tight",
                      inverse && "text-white/50"
                    )}
                  >
                    /month
                  </span>
                </div>
                <button
                  onClick={() => {
                    if (buttonText === "Get started for free") {
                      // Redirect to signup page
                      window.location.href = '/Signup';
                    } else {
                      // Proceed with checkout logic
                      handleCheckout(title);
                    }
                  }}
                  className={twMerge(
                    "btn btn-primary w-full mt-[30px]",
                    inverse && "bg-white text-black"
                  )}
                  disabled={loadingState[title]} // Disable button while loading
                >
                    {loadingState[title] ? "Processing..." : buttonText}
                </button>

                <ul className="flex flex-col gap-5 mt-8">
                  {features.map((feature) => (
                    <li className="text-sm flex items-center gap-4">
                      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                        <CheckIcon className="w-full h-full" />
                      </div>
                      <span className="flex-grow">{feature}</span>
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