"use client";
import React, { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import Image from "next/image";
import abdulrehman from "@/assets/abdulrehman.jpg";
import aizan from "@/assets/aizan.jpg";
import tehseen from "@/assets/tehseen.jpg";

const teamData = [
  {
    imgSrc: abdulrehman.src,
    name: "Abdul Rehman Khan",
    regNo: "Sp21-BSE-002",
    heading: "Web Developer & AI Specialist",
    content: "Expert in creating responsive web applications and leveraging AI technologies to deliver innovative solutions.",
  },
  {
    imgSrc: aizan.src,
    name: "Aizan Ahmed",
    regNo: "Sp21-BSE-008",
    heading: "Mobile & Backend Developer",
    content: "Skilled in building robust mobile applications and designing scalable backend systems.",
  },
  {
    imgSrc: tehseen.src,
    name: "Tehseen Raza",
    heading: "Supervisor & Project Manager",
    content: "Experienced in overseeing complex projects, ensuring timely delivery, and managing cross-functional teams effectively.",
  },
];

const OurTeam: React.FC = () => {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  return (
    <section id="ourteam" ref={sectionRef}>
      <div className="relative w-full px-6 py-16 bg-white">
        <h2 className="text-center text-4xl font-bold text-gray-800 mb-10">
          Our Team
        </h2>
        <div className="relative flex justify-center items-center">
          <motion.div
            className="absolute -z-10"
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <svg
              className="w-[700px] h-[700px]"
              viewBox="0 0 700 700"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M350 0C542.076 0 700 157.924 700 350C700 542.076 542.076 700 350 700C157.924 700 0 542.076 0 350C0 157.924 157.924 0 350 0Z"
                stroke="#F7E2D2"
                strokeWidth="50"
              />
            </svg>
          </motion.div>
          <div className="relative flex flex-wrap gap-8">
            {teamData.map((member, index) => (
              <motion.div
                key={index}
                className="relative group w-[250px] h-[250px] rounded-full overflow-hidden border-4 border-orange-300"
                whileHover={{
                  scale: 1.1,
                }}
              >
                <Image
                  src={member.imgSrc}
                  alt={member.heading}
                  height={250}
                  width={250}
                  className="w-full h-full object-cover rounded-full"
                />
                <motion.div
                  className="absolute inset-0 flex flex-col justify-center items-center bg-black bg-opacity-70 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {/* Heading and Content */}
                  <div>
                    <h3 className="text-md mx-3 text-center font-semibold text-white mb-2">
                      {member.heading}
                    </h3>
                    <p className="text-sm text-gray-300 text-center">
                      {member.content}
                    </p>
                  </div>
                  {/* Name and Registration Number with Delay */}
                  <motion.div
                    className="mt-4 text-center"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                  >
                    <p className="text-base text-white font-bold">{member.name}</p>
                    <p className="text-sm text-gray-300">{member.regNo}</p>
                  </motion.div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurTeam;
