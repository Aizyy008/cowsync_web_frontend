/* eslint-disable react/jsx-key */
"use client";
import avatar1 from "@/assets/landingPageAssests/avatar-1.jpg";
import avatar2 from "@/assets/landingPageAssests/avatar-2.jpg";
import avatar3 from "@/assets/landingPageAssests/avatar-3.jpg";
import avatar4 from "@/assets/landingPageAssests/avatar-4.jpeg";
import avatar5 from "@/assets/landingPageAssests/avatar-5.jpg";
import avatar6 from "@/assets/landingPageAssests/avatar-6.jpeg";
import avatar7 from "@/assets/landingPageAssests/avatar-7.jpg";
import avatar8 from "@/assets/landingPageAssests/avatar-8.jpg";
import avatar9 from "@/assets/landingPageAssests/avatar-9.jpeg";
import Image from "next/image";
import React from "react";
import { twMerge } from "tailwind-merge";
import { motion, useScroll, useTransform } from "framer-motion";

const testimonials = [
  {
    text: "COWSYNC has completely transformed how I manage my dairy farm—super easy to track cow health and milk production!",
    imageSrc: avatar1.src,
    name: "Hafiza Sundus Farooq",
    username: "@SundusFarooq",
  },
  {
    text: "The disease detection feature saved us time and money no more guesswork in diagnosing cow illnesses.",
    imageSrc: avatar2.src,
    name: "Dr. Iftikhar Azim Niaz",
    username: "@IftikharAzim",
  },
  {
    text: "Thanks to COWSYNC’s geofencing, I always know where my cows are. It’s like having extra eyes on the farm!",
    imageSrc: avatar3.src,
    name: "Dr Javed Iqbal",
    username: "@javedIqbal",
  },
  {
    text: "The app’s user-friendly interface makes managing my cows a breeze. Couldn’t ask for a better system!",
    imageSrc: avatar4.src,
    name: "Muzzafar Iqbal",
    username: "@IqbalMuzzafar",
  },
  {
    text: "With COWSYNC, tracking milk production is effortless, and it’s boosted our efficiency tremendously.",
    imageSrc: avatar5.src,
    name: "Mr. Muhammad Rashid Mukhtar",
    username: "@Rashid",
  },
  {
    text: "The advanced analytics are a lifesaver! I can make informed decisions for my farm with detailed data at my fingertips.",
    imageSrc: avatar6.src,
    name: "Dr Tehseen Riaz Abbasi",
    username: "@tehseenAbbasi",
  },
  {
    text: "Since using COWSYNC, I’ve been able to manage my livestock with more precision and care, which my farm truly needed.",
    imageSrc: avatar7.src,
    name: "Miss Lailma Javed",
    username: "@Lailmajaved",
  },
  {
    text: "I love how COWSYNC integrates cow health records and daily reports seamlessly. My workflow is much smoother now",
    imageSrc: avatar8.src,
    name: "Dr. Nusrat Shaheen",
    username: "@Nusrat",
  },
  {
    text: "COWSYNC’s customer support is fantastic—whenever I need help, they’re quick to respond and guide me.",
    imageSrc: avatar9.src,
    name: "Dr. Majid Iqbal Khan",
    username: "@MajidKhan",
  },
];

const firstColumn = testimonials.slice(0, 3);
const secondColumn = testimonials.slice(3, 6);
const thirdColumn = testimonials.slice(6, 9);

const TestimonialsColumn = (props: {
  className?: string;
  testimonials: typeof testimonials;
  duration?: number;
}) => (
  <div className={props.className}>
    <motion.div
    animate={{
      translateY: "-50%",
    }}
    transition={{ 
      repeat:Infinity,
      repeatType: 'loop',
      duration: props.duration || 10,
      ease:'linear',
     }}
     className="flex flex-col gap-6 mt-10 pb-6 ">
      {[...new Array(2)].fill(0).map((_, index) => (
        <React.Fragment key={index}>
          {props.testimonials.map(({ text, imageSrc, name, username }) => (
            <div className="card">
              <div> {text}</div>
              <div className="flex items-center gap-2  mt-5">
                <Image
                  src={imageSrc}
                  width={40}
                  height={40}
                  alt={name}
                  className=" h-10 w-10 rounded-full"
                />
              </div>
              <div className="flex flex-col">
                <div className="font-medium tracking-tight leading-5">
                  {name}
                </div>
                <div className="tracking-tight leading-5">{username}</div>
              </div>
            </div>
          ))}
        </React.Fragment>
      ))}
    </motion.div>
  </div>
);

const Testimonials = () => {
  return (
    <section id="customers" className="bg-white">
      <div className="container">
        <div className="max-w-[540px] mx-auto">
          <div className=" flex justify-center">
            
          </div>
          <h2 className=" text-center text-3xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text mt-5   md:text-[50px] md:leading-[60px]">
            What our customers say about their experience 
          </h2>
          <p className="text-center text-[22px] leading-[30px] tracking-tighter text-[#010D3E] mt-5">
            From intutive design to powerful features,our app has become an
            essiential tool for users around the Paksitan
          </p>
        </div>

        <div className="flex justify-center gap-6 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)] max-h-[738px] overflow-hidden">
          <TestimonialsColumn testimonials={firstColumn} duration={15}/>
          <TestimonialsColumn
            testimonials={secondColumn}
            className="hidden md:block"
            duration={19}
          />
          <TestimonialsColumn
            testimonials={thirdColumn}
            className="hidden lg:block"
            duration={17}
          />
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
