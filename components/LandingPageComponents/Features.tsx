"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import geofencing from "@/assets/Geofencing.png";
import vetIntegration from "@/assets/VeterinaryIntegration.png";
import diseasteDetection from "@/assets/diseaseDetection.png";
import diseaseprevention from "@/assets/DiseasePrevention.png";

const features = [
  {
    id: 1,
    title: "Geofencing",
    description: "Set boundaries and monitor livestock movement in real-time with precise geofencing technology.",
    imageSrc: geofencing.src,
  },
  {
    id: 2,
    title: "Veterinary Integration",
    description: "Seamlessly contact with existing veterinary in your area for enhanced health management and care.",
    imageSrc: vetIntegration.src,
  },
  {
    id: 3,
    title: "Real-time Disease Detection",
    description: "Detect diseases instantly with real-time monitoring and advanced analytics.",
    imageSrc: diseasteDetection.src,
  },
  {
    id: 4,
    title: "Disease Prevention Measures",
    description: "Proactively prevent diseases with tailored prevention measures to safeguard livestock health.",
    imageSrc: diseaseprevention.src,
  },
];

export default function FeaturesCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Automatically rotate cards every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % features.length);
    }, 3000);

    return () => clearInterval(interval); // Cleanup on unmount
  }, []);

  const getCardPosition = (index: number) => {
    const position =
      (index - currentIndex + features.length) % features.length;
    return position;
  };

  const sectionRef = useRef(null);
    const { scrollYProgress } = useScroll({
      target: sectionRef,
      offset: ["start end", "end start"],
    });
 

  return (
    <section id="features" ref={sectionRef}>
    <div className="relative flex flex-col items-center justify-center min-h-screen px-4 mt-0">
      <div className="relative flex w-full max-w-7xl gap-8 justify-center">
        {features.map((feature, index) => {
          const position = getCardPosition(index);
          const isVisible = position < 3;

          // Unique rotation and movement styles based on position
          const motionVariants = {
            initial: {
              opacity: 0,
              x: position === 0 ? -300 : position === 1 ? 300 : 0,
              y: position === 0 ? -50 : position === 2 ? 50 : 0,
              rotate: position === 0 ? -10 : position === 2 ? 10 : 0,
            },
            animate: {
              opacity: 1,
              x: 0,
              y: 0,
              rotate: 0,
              transition: {
                duration: 0.8,
                ease: "easeInOut",
              },
            },
            exit: {
              opacity: 0,
              x: position === 0 ? 300 : position === 1 ? -300 : 0,
              y: position === 0 ? 50 : position === 2 ? -50 : 0,
              rotate: position === 0 ? 10 : position === 2 ? -10 : 0,
              transition: {
                duration: 0.8,
                ease: "easeInOut",
              },
            },
          };

          return (
            <AnimatePresence key={feature.id}>
              {isVisible && (
                <motion.div
                  className={`relative flex w-[40%] max-w-[700px] h-[650px] bg-white text-gray-800 rounded-xl shadow-2xl overflow-hidden transform`}
                  variants={motionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  {/* Left: Content */}
                  <div className="p-6 w-full flex flex-col justify-between">
                    <h2 className="text-2xl font-bold mb-2 text-indigo-800">
                      {feature.title}
                    </h2>

                    {/* Image between title and description */}
                    <div className="w-full h-auto mb-4">
                      <Image
                        src={feature.imageSrc}
                        alt={feature.title}
                        width={600}
                        height={700}
                        
                       
                      />
                    </div>

                    <p className="text-sm text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          );
        })}
      </div>
    </div>
    </section>
  );
}
