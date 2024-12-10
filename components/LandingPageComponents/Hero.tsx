"use client";
import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import ReactPlayer from "react-player";
import { motion, useScroll, AnimatePresence } from "framer-motion";

import pic1 from "@/assets/landingPageAssests/pic11.jpg";
import pic2 from "@/assets/landingPageAssests/pic22.jpg";
import pic3 from "@/assets/landingPageAssests/pic33.jpg";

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

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleNextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % sliderImages.length);
  };

  const handlePrevSlide = () => {
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + sliderImages.length) % sliderImages.length
    );
  };

  useEffect(() => {
    const interval = setInterval(() => {
      handleNextSlide();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="pt-8 pb-20 md:pt-5 md:pb-10 bg-[radial-gradient(ellipse_200%_100%_at_bottom_left,#183EC2,#EAEEFE_100%)] overflow-x-clip"
    >
      <div className="container">
        <div className="md:flex items-center">
          <div className="md:w-[478px] ">
            <h1 className="text-5xl md:7xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text mt-6">
              Pathway to productivity
            </h1>
            <p className="text-xl text-[#010D3E] tracking-tight mt-6">
              Its time to turn your farming into a professional, profitable,
              secure business using modern technology, sustainable practices,
              and innovation, while ensuring healthier livestock and providing
              high-quality products to consumers through advanced technologies.
            </p>
            <div className="flex items-center mt-12 gap-5">
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn text-white btn-primary hover:bg-[#002E80]"
              >
                Demo
              </button>
              <Link
                href="../Appointment"
                className="btn btn-text bg-white text-black hover:bg-[#002E80] hover:text-white"
              >
                Schedule an Appointment
              </Link>

            </div>
          </div>

          {/* Slider section remains the same as in your original code */}
          <div className="mt-20 md:mt-0 md:h-[500px] md:flex-1 relative">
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
                  <div className="absolute bottom-8 left-8 z-10 bg-black bg-opacity-50 p-6 rounded-lg text-white backdrop-blur-md">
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

      {/* Video Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative bg-white rounded-lg p-5 max-w-3xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-2 right-1 text-black font-bold "
              onClick={() => setIsModalOpen(false)}
            >
              &#10005;
            </button>
            <ReactPlayer
              url="/Cowsync.mp4"  
              controls
              width="100%"
              height="auto"
              style={{ maxHeight: '80vh' }}
              className="rounded-lg"
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default Hero;