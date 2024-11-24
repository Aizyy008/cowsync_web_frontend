"use client";
import React, { useRef } from "react";
import ProductImage from "@/assets/imggg.png";
import PyramidImage from "@/assets/landingPageAssests/pyramid.png";
import TubeImage from "@/assets/landingPageAssests/tube.png";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Features from "./Features";

const ProductShowcase = () => {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const translateY = useTransform(scrollYProgress, [0, 1], [150, -150]);

  return (
    <section
    id="features"
      ref={sectionRef}
      className=" bg-gradient-to-b from-[#FFFFFF] to-[#D2DCFF] py-24 overflow-x-clip"
    >

       <div className="relative flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-800 via-indigo-700 to-blue-600 px-4 container">
        <div className="max-w-[540px] mx-auto">
          <div className="flex justify-center">
          </div>
          
        </div>
        <div className="relative">
        <h2 className="mt-16  text-center text-3xl font-bold tracking-tighter bg-white text-transparent bg-clip-text    md:text-[54px] md:leading-[60px]">
            Features
          </h2>
          <Features/>
          
          <motion.img
            src={PyramidImage.src}
            alt="PyramidImage"
            height={262}
            width={262}
            className="hidden md:block absolute -right-36 -top-32"
            style={{
              translateY: translateY,
            }}
          />
          <motion.img
            src={TubeImage.src}
            alt="TubeImage"
            height={248}
            width={248}
            className="hidden md:block  absolute bottom-34 -left-36"
            style={{
              translateY: translateY,
            }}
          />
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;
