"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import pic1 from "@/assets/landingPageAssests/poster.png";

const AboutUs = () => {
  
    const sectionRef = useRef(null);
    const [totalFarms, setTotalFarms] = useState<number | null>(null);
    const [totalFarmers, setTotalFarmers] = useState<number | null>(null);
    const [totalCows, setTotalCows] = useState<number | null>(null);
    const { scrollYProgress } = useScroll({
      target: sectionRef,
      offset: ["start end", "end start"],
    });

    const getTotalFarms = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-total-farms/`);
        if (!response.ok) {
          setTotalFarms(100);
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setTotalFarms(data.total_farms);
      } catch (error) {
        setTotalFarms(100);
        console.error("Error:", error);
      }
    };
  
    const getTotalUsersByRoles = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get_total_users_by_role/`);
        if (response.ok) {
          setTotalFarmers(100);
          const data = await response.json();
          setTotalFarmers(data.Farmers);
        } else {
          throw new Error("Failed to fetch data");
        }
      } catch (error) {
        setTotalFarmers(100);
        console.error("Error fetching user data:", error);
      }
    }


    const fetchTotalCows = async ()=>{
      if(typeof window !== "undefined"){
        try{
          const response = await fetch(` ${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-total-cows/`);
          if (!response.ok){
            setTotalCows(2000);
            throw new Error(`HTTP error! status: ${response.status}`);
            
          }
          const data = await response.json();
          setTotalCows(data.totalCows);
        }catch(e){
          setTotalCows(2000);
          console.error("Error fetching farm total cows", e);
        }
      }
    };

    useEffect(() => {
      getTotalFarms();
      getTotalUsersByRoles();
      fetchTotalCows();
    }, []); // Empty dependency array ensures this runs once when the component mounts
    
  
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
          <div className="rounded-lg  p-6 flex items-center justify-center w-[300px] h-[300px] md:w-[600px] md:h-[600px]">
            <Image
              src={pic1}
              alt="COWSYNC POSTER"
              
              className="rounded-lg object-cover"
            />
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
              <span className="text-2xl font-bold">{totalFarms}</span>
              <span className="text-gray-500 font-bold">Farms Registered</span>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-gray-100 rounded-lg p-4 flex justify-between items-center shadow-sm"
            >
              <span className="text-2xl font-bold">{totalFarmers}</span>
              <span className="text-gray-500 font-bold">Active Farmers</span>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-gray-100 rounded-lg p-4 flex justify-between items-center shadow-sm"
            >
              <span className="text-2xl font-bold">{totalCows}</span>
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
