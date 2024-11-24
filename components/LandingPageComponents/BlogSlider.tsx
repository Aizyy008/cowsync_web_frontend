"use client";
import React, { useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, useScroll } from "framer-motion";
import ArrowRight from "@/assets/landingPageAssests/arrow-right.svg";
import pic1 from "@/assets/landingPageAssests/Picture1.png";
import pic2 from "@/assets/landingPageAssests/Picture2.png";
import pic3 from "@/assets/landingPageAssests/Picture3.png";

const blogPosts = [
  {
    srNo: 1,
    title: "Creating Streamlined Safeguarding Processes with COWSYNC",
    description: "A streamlined approach to safeguarding responsibilities using COWSYNC.",
    imageSrc: pic1.src,
    link: "#",
    date: "2024-11-15",
    isActive: true,
  },
  {
    srNo: 2,
    title: "What are your safeguarding responsibilities?",
    description: "Understand your safeguarding responsibilities in depth.",
    imageSrc: pic2.src,
    link: "#",
    date: "2024-10-25",
    isActive: true,
  },
  {
    srNo: 3,
    title: "Revamping the Membership Model with Abdul Rehman Khan",
    description: "Exploring innovative membership models for modern businesses.",
    imageSrc: pic3.src,
    link: "#",
    date: "2024-09-10",
    isActive: false,
  },
];

const BlogSlider = () => {
  const router = useRouter();
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const handleReadMore = () => {
    // Navigate to the ActiveBlogsPage
    router.push("/active-blogs");
  };

  return (
    <section id="blogs" ref={sectionRef} className="py-24 bg-white">
       <div className="container mx-auto max-w-[1040px] text-center">
        <h2 className="text-center text-3xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text mt-5 md:text-[54px] md:leading-[60px]">
          Caring is the new marketing
        </h2>
        <p className="text-center text-[22px] leading-[30px] tracking-tighter text-[#010D3E] mt-5">
          Through our blog, we cater to the best place to read about the latest membership insights, trends, and more.
        </p>

        {/* Horizontal Scroll Wrapper */}
        <motion.div
          className="flex flex-col sm:flex-row space-y-6  sm:space-y-0 sm:space-x-6 mt-10"
          drag="x"
          dragConstraints={{ left: -300, right: 0 }}
          whileTap={{ cursor: "grabbing" }}
        >
          {blogPosts.map((post, index) => (
            <motion.div
              key={index}
              className="relative w-full sm:w-[300px] xs:w-[100px] bg-white rounded-lg shadow-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Image Section */}
              <div className="relative w-full h-[200px]">
                <Image
                  src={post.imageSrc}
                  alt={post.title}
                  layout="fill"
                  objectFit="cover"
                  className="rounded-t-lg"
                />
              </div>

              {/* Overlay Container */}
              <div className=" absolute -bottom-5 md:-bottom-20  lg:-bottom-20 left-0 right-0 bg-white/80 p-5 shadow-lg rounded-lg mx-5">
                <h3 className="text-xs md:text-lg lg:text-lg font-bold">
                  {post.title}
                </h3>
                <a
                  href={post.link}
                  className="text-blue-500 inline-flex items-center mt-3 text-xs md:text-lg lg:text-lg"
                >
                  Readmore
                  <ArrowRight className="ml-1 w-4 h-4" />
                </a>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default BlogSlider;