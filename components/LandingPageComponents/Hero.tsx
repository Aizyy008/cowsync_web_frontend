"use client";
import React, { useRef, useState, useEffect } from "react";
import ArrowIcon from "@/assets/landingPageAssests/arrow-right.svg";
import CylinderImage from "@/assets/landingPageAssests/cylinder.png";
import NoodleImage from "@/assets/landingPageAssests/noodle.png";
import pic1 from "@/assets/landingPageAssests/pic11.jpg";
import pic2 from "@/assets/landingPageAssests/pic22.jpg";
import pic3 from "@/assets/landingPageAssests/pic33.jpg";
import Image from "next/image";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import Link from "next/link";

// Sample slider images
const sliderImages = [
  {
    imageSrc: pic1.src,
    title: "Innovative Solutions",
    description: "Bringing technology to agriculture for better yields.",
  },
  {
    imageSrc: pic2.src,
    title: "Smart Farming",
    description: "Leveraging modern techniques for sustainable growth.",
  },
  {
    imageSrc: pic3.src,
    title: "Future of Agriculture",
    description: "Building a greener and more efficient future.",
  },
];

const Hero = () => {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start end", "end start"],
  });
  const translateY = useTransform(scrollYProgress, [0, 1], [150, -150]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % sliderImages.length);
  };

  const handlePrevSlide = () => {
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + sliderImages.length) % sliderImages.length
    );
  };

  // Auto-slide feature using useEffect
  useEffect(() => {
    const interval = setInterval(() => {
      handleNextSlide();
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval); // Clear interval on component unmount
  }, []);

  return (
    <section
      ref={heroRef}
      className="pt-8 pb-20 md:pt-5 md:pb-10 bg-[radial-gradient(ellipse_200%_100%_at_bottom_left,#183EC2,#EAEEFE_100%)] overflow-x-clip"
    >
      <div className="container">
        <div className="md:flex items-center">
          <div className="md:w-[478px]">
            <div className="text-sm inline-flex border border[#222]/10 px-3 py-1 rounded-lg tracking-tight">
              Version 1.0 is here
            </div>
            <h1 className="text-5xl md:7xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text mt-6">
              Pathway to productivity
            </h1>
            <p className="text-xl text-[#010D3E] tracking-tight mt-6">
              Its time to turn your farming into a professional, profitable,
              secure business using modern technology, sustainable practices,
              and innovation.
            </p>
            <div className="flex gap-1 items-center mt-[30px]">
              <Link href="../Signup" className="btn btn-primary">
                Join Now
              </Link>
              <button className="btn btn-text gap-1" onClick={handleNextSlide}>
                <span>Learn more</span>
                <ArrowIcon className="h-5 w-5 gap-2 inline-flex" />
              </button>
            </div>
          </div>

          <div className="mt-20 md:mt-0 md:h-[500px] md:flex-1 relative">
            {/* Slider Section */}
            <div className="relative w-full h-full overflow-hidden rounded-lg shadow-lg">
              <AnimatePresence mode="wait">
                <motion.div
                  key={sliderImages[currentIndex].imageSrc}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.8 }}
                  className="absolute w-full h-full"
                >
                  <Image
                    src={sliderImages[currentIndex].imageSrc}
                    alt={sliderImages[currentIndex].title}
                    layout="fill"
                    objectFit="cover"
                    className="rounded-lg"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute  bottom-8 left-8 z-10 bg-black bg-opacity-50 p-6 rounded-lg text-white backdrop-blur-md">
                    <motion.h3
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="text-3xl font-bold"
                    >
                      {sliderImages[currentIndex].title}
                    </motion.h3>
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="mt-4 text-lg"
                    >
                      {sliderImages[currentIndex].description}
                    </motion.p>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="absolute inset-0 flex justify-between items-center">
                <button
                  onClick={handlePrevSlide}
                  className="bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-70 transition-all shadow-lg"
                >
                  &#10094;
                </button>
                <button
                  onClick={handleNextSlide}
                  className="bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-70 transition-all shadow-lg"
                >
                  &#10095;
                </button>
              </div>
            </div>

            
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
