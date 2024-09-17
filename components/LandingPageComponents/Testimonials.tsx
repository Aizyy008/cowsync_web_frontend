/* eslint-disable react/jsx-key */
"use client";
import avatar1 from "@/assets/landingPageAssests/avatar-1.png";
import avatar2 from "@/assets/landingPageAssests/avatar-2.png";
import avatar3 from "@/assets/landingPageAssests/avatar-3.png";
import avatar4 from "@/assets/landingPageAssests/avatar-4.png";
import avatar5 from "@/assets/landingPageAssests/avatar-5.png";
import avatar6 from "@/assets/landingPageAssests/avatar-6.png";
import avatar7 from "@/assets/landingPageAssests/avatar-7.png";
import avatar8 from "@/assets/landingPageAssests/avatar-8.png";
import avatar9 from "@/assets/landingPageAssests/avatar-9.png";
import Image from "next/image";
import React from "react";
import { twMerge } from "tailwind-merge";
import { motion, useScroll, useTransform } from "framer-motion";

const testimonials = [
  {
    text: "As a seasoned designer always on the lookout for innovative tools, Framer.com instantly grabbed my attention.",
    imageSrc: avatar1.src,
    name: "Natasha Khan",
    username: "@natasha00",
  },
  {
    text: "Our team's productivity has skyrocketed since we started using this tool. ",
    imageSrc: avatar2.src,
    name: "Aizan Ahmed",
    username: "@ahmeedAizan",
  },
  {
    text: "This app has completely transformed how I manage my projects and deadlines.",
    imageSrc: avatar3.src,
    name: "Abdul Rehman Khan",
    username: "@mani11811",
  },
  {
    text: "I was amazed at how quickly we were able to integrate this app into our workflow.",
    imageSrc: avatar4.src,
    name: "Usman Khan",
    username: "@usmaan19",
  },
  {
    text: "Planning and executing events has never been easier. This app helps me keep track of all the moving parts, ensuring nothing slips through the cracks.",
    imageSrc: avatar5.src,
    name: "Sameer",
    username: "@Sam129",
  },
  {
    text: "The customizability and integration capabilities of this app are top-notch.",
    imageSrc: avatar6.src,
    name: "Fatima Sana",
    username: "@sanaFatima23",
  },
  {
    text: "Adopting this app for our team has streamlined our project management and improved communication across the board.",
    imageSrc: avatar7.src,
    name: "Tayyab Zia",
    username: "@tayyab123",
  },
  {
    text: "With this app, we can easily assign tasks, track progress, and manage documents all in one place.",
    imageSrc: avatar8.src,
    name: "Mareeha",
    username: "@mehahah",
  },
  {
    text: "Its user-friendly interface and robust features support our diverse needs.",
    imageSrc: avatar9.src,
    name: "Abdullah Khan",
    username: "@abdullah09",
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
            <div className=" text-sm inline-flex border border[#222]/10 px-3 py-1 rounded-lg tracking-tight">
              Testimonials
            </div>
          </div>
          <h2 className=" text-center text-3xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text mt-5   md:text-[54px] md:leading-[60px]">
            What our users say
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
