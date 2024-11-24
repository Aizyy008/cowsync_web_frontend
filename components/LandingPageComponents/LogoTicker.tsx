"use client";
import React from "react";
import nextjs from "@/assets/landingPageAssests/nextjs.1024x617.png";
import django from "@/assets/landingPageAssests/django-original.1024x439.png";
import flutter from "@/assets/landingPageAssests/flutter.826x1024.png";
import typescript from "@/assets/landingPageAssests/file-type-typescript-official.1024x1024.png";
import heroku from "@/assets/landingPageAssests/heroku.1024x288.png";
import tailwindcss from "@/assets/landingPageAssests/tailwindcss.256x32.png";
import vercel from "@/assets/landingPageAssests/vercel.1024x899.png";
import postgresql from "@/assets/landingPageAssests/postgresql.png";
import figma from "@/assets/landingPageAssests/figma.684x1024.png";
import firebase from "@/assets/landingPageAssests/file-type-firebase.746x1024.png";
import { motion } from "framer-motion";

const LogoTicker = () => {
  return (
    <div className="py-8 pb-0 md:py-12 bg-white">
      <div className="container">
      <h1 className="text-center pb-4 text-5xl md:7xl font-bold tracking-tighter leading-none bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text mt-14 ">
              Technology Stack
            </h1>
            
        <div className="mt-20 flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black,transparent)]">
          
          <motion.div
            className="flex gap-14 flex-none pr-14"
            animate={{
              translateX: "-50%",
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
              repeatType: "loop",
            }}
          >
            <motion.img
              src={nextjs.src}
              alt="nextjs"
              className="logo-ticker-image"
            />
            <motion.img
              src={django.src}
              alt="django"
              className="logo-ticker-image"
            />
            <motion.img
              src={flutter.src}
              alt="flutter"
              className="logo-ticker-image"
            />
            <motion.img
              src={typescript.src}
              alt="typescript"
              className="logo-ticker-image"
            />
            <motion.img
              src={heroku.src}
              alt="heroku"
              className="logo-ticker-image"
            />
            <motion.img
              src={tailwindcss.src}
              alt="tailwindcss"
              className="logo-ticker-image"
            />
              <motion.img
              src={figma.src}
              alt="figma"
              className="logo-ticker-image"
            />
              
              <motion.img
              src={postgresql.src}
              alt="postgresql"
              className="logo-ticker-image"
            />
              <motion.img
              src={vercel.src}
              alt="vercel"
              className="logo-ticker-image"
            />
            <motion.img
              src={firebase.src}
              alt="firebase"
              className="logo-ticker-image"
            />

            {/* Second Set of Logos for animation */}
            <motion.img
              src={nextjs.src}
              alt="nextjs"
              className="logo-ticker-image"
            />
            <motion.img
              src={django.src}
              alt="django"
              className="logo-ticker-image"
            />
            <motion.img
              src={flutter.src}
              alt="flutter"
              className="logo-ticker-image"
            />
            <motion.img
              src={typescript.src}
              alt="typescript"
              className="logo-ticker-image"
            />
            <motion.img
              src={heroku.src}
              alt="heroku"
              className="logo-ticker-image"
            />
            <motion.img
              src={tailwindcss.src}
              alt="tailwindcss"
              className="logo-ticker-image"
            />
              <motion.img
              src={figma.src}
              alt="figma"
              className="logo-ticker-image"
            />
              
              <motion.img
              src={postgresql.src}
              alt="postgresql"
              className="logo-ticker-image"
            />
              <motion.img
              src={vercel.src}
              alt="vercel"
              className="logo-ticker-image"
            />
            <motion.img
              src={firebase.src}
              alt="firebase"
              className="logo-ticker-image"
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LogoTicker;
