"use client"
import React, { useRef } from "react";
import ArrowIcon from "@/assets/landingPageAssests/arrow-right.svg";
import StarImage from "@/assets/landingPageAssests/star.png";
import SpringImage from "@/assets/landingPageAssests/spring.png";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";

const CallToAction = () => {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const translateY = useTransform(scrollYProgress, [0, 1], [150, -150]);

  return (
    <section id="help" ref={sectionRef} className="  bg-gradient-to-b from-[#FFFFFF] to-[#D2DCFF] py-24 overflow-x-clip">
    <div className="container ">
        <div className="max-w-[540px] mx-auto relative">
          <h2 className="text-center text-3xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text mt-5   md:text-[54px] md:leading-[60px]">
           Signup For Free Today
          </h2>
          <p className="text-center text-[22px] leading-[30px] tracking-tighter text-[#010D3E] mt-5">
          Unlock the future of smart farming with cutting-edge tools and real-time insights.
          Maximize your farms potential with features designed to track progress, boost efficiency, and ensure healthier livestock.
          </p>
          <motion.img
            src={StarImage.src}
            alt="StarImage"
            width={360}
            className=" absolute -left-[350px] -top-[137px]"
            style={{
              translateY: translateY,
            }}
          />
           <motion.img
            src={SpringImage.src}
            alt="SpringImage"
            width={360}
            className=" absolute -right-[331px] -top-[19px]"
            style={{
              translateY: translateY,
            }}
          />
          <div className="flex gap-2 justify-center mt-[40px]">
          <Link href="../Signup" className="btn btn-primary">Join Now</Link>
            {/* <button className="btn btn-text gap-1">
              <span>Learn more</span>
              <ArrowIcon className="h-5 w-5 gap-2 inline-flex" />
            </button> */}
          </div>

      </div>
    </div>
  </section>
  );
}

export default CallToAction;
