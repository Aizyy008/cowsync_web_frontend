"use client";
import React, { useRef } from "react";
import ProductImage from "@/assets/imggg.png";
import PyramidImage from "@/assets/landingPageAssests/pyramid.png";
import TubeImage from "@/assets/landingPageAssests/tube.png";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";

const ProductShowcase = () => {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const translateY = useTransform(scrollYProgress, [0, 1], [150, -150]);

  return (
    <section
    id="about"
      ref={sectionRef}
      className=" bg-gradient-to-b from-[#FFFFFF] to-[#D2DCFF] py-24 overflow-x-clip"
    >
      <div className="container ">
        <div className="max-w-[540px] mx-auto">
          <div className="flex justify-center">
            <div className="text-sm inline-flex border border[#222]/10 px-3 py-1 rounded-lg tracking-tight">
              Boost your productivity
            </div>
          </div>
          <h2 className="  text-center text-3xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text mt-5   md:text-[54px] md:leading-[60px]">
            A more effective way to track progress
          </h2>
          <p className="text-center text-[22px] leading-[30px] tracking-tighter text-[#010D3E] mt-5">
          Revolutionize progress tracking with COWSYNC: real-time data, disease prevention, and location monitoring to boost farm efficiency and ensure premium milk quality.
          </p>
        </div>
        <div className="relative">
          <Image src={ProductImage} alt="ProductImage" className="mt-10 " />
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
            className="hidden md:block  absolute bottom-24 -left-36"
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
