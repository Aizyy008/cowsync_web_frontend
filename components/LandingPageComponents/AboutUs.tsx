"use client";
import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";

const AboutUs = () => {
  
    const sectionRef = useRef(null);
    const { scrollYProgress } = useScroll({
      target: sectionRef,
      offset: ["start end", "end start"],
    });
  
  return (
    <div className="bg-white">
    <section id="about" ref={sectionRef} className="container bg-white mx-auto py-16">
      {/* Section Title */}
      <h2 className="text-center text-3xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text    md:text-[54px] md:leading-[60px] mb-12">
        About us
      </h2>

      {/* Content Wrapper */}
      <div className="flex flex-col md:flex-row items-center gap-10">
        
        {/* Image and Thought Bubble Section */}
        <div className="relative w-full md:w-1/2 flex justify-center">
          <div className="rounded-lg bg-pink-100 p-6 flex items-center justify-center w-[300px] h-[300px] md:w-[600px] md:h-[600px]">
            <Image
              src=""
              alt="COWSYNC POSTER"
              width={300}
              height={300}
              className="rounded-lg object-cover"
            />
            
            {/* Thought Bubble */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute top-4 left-[50%] translate-x-[-50%] bg-white p-2 rounded-full shadow-md"
            >
              <p className="text-black text-sm">❤️</p>
            </motion.div>
          </div>
        </div>

        {/* Text and Statistics Section */}
        <div className="flex flex-col w-full md:w-1/2">
          
          <p className="text-[20px] leading-[30px] tracking-tighter text-[#010D3E] mt-5">
            At CowSync, we are dedicated to revolutionizing cattle management through advanced technology. We understand the challenges faced by modern cattle farms in maintaining the health, safety, and productivity of their herds. Our innovative platform integrates real-time data collection from wearable sensors with intuitive software, providing cattle farmers with actionable insights for better decision-making.
          </p>
          <p className="text-[20px] leading-[30px] tracking-tighter text-[#010D3E] mt-5 mb-5">
            Our mission is to enhance the well-being of livestock and optimize farm operations by offering a comprehensive, user-friendly solution. With CowSync, farmers can monitor vital parameters such as cow orientation, movement, and environmental factors, enabling them to respond swiftly to any changes in their herd's condition.
          </p>

          {/* Statistics Cards */}
          <div className="flex flex-col gap-4">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-gray-100 font-bold rounded-lg p-4 flex justify-between items-center shadow-sm"
            >
              <span className="text-2xl font-bold">1250</span>
              <span className="text-gray-500 font-bold">Farms Registered</span>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-gray-100 rounded-lg p-4 flex justify-between items-center shadow-sm"
            >
              <span className="text-2xl font-bold">+350</span>
              <span className="text-gray-500 font-bold">Active Farmers</span>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-gray-100 rounded-lg p-4 flex justify-between items-center shadow-sm"
            >
              <span className="text-2xl font-bold">20,000</span>
              <span className="text-gray-500 font-bold">Monitored cows</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
    </div>
  );
};

export default AboutUs;
