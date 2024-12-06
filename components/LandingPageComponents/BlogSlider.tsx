"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import noImage from "@/assets/no-blog.jpg";
import Link from "next/link";

interface Blog {
  sr_no: number;
  title: string;
  description: string;
  cover_image_url?: string | null;
  date?: string;
  link?: string;
  is_active: boolean;
}

const BlogSlider: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-blogs-records/`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch blogs");
        }

        const data = await response.json();

        // Filter blogs to only show active ones
        const activeBlogs = data.filter((blog: Blog) => blog.is_active);

        setBlogs(activeBlogs);
      } catch (error) {
        console.error("Error fetching blogs:", error);
      }
    };

    fetchBlogs();
  }, []);

  const handleNext = () => {
    if (blogs.length > 3) {
      setCurrentIndex((prevIndex) =>
        prevIndex + 3 >= blogs.length ? 0 : prevIndex + 3
      );
    }
  };

  const handlePrev = () => {
    if (blogs.length > 3) {
      setCurrentIndex((prevIndex) =>
        prevIndex - 3 < 0 ? blogs.length - 3 : prevIndex - 3
      );
    }
  };

  return (
    <section id="blogs" className="py-24 bg-white">
      <div className="container mx-auto max-w-[1200px] text-center">
        <h2 className="text-center text-3xl font-bold tracking-tighter bg-gradient-to-b from-black to-[#002E80] text-transparent bg-clip-text mt-5 md:text-[54px] md:leading-[60px]">
          Caring is the new marketing
        </h2>
        <p className="text-center text-[22px] leading-[30px] tracking-tighter text-[#010D3E] mt-5">
          Through our blog, we cater to the best place to read about the latest membership insights, trends, and more.
        </p>

        {/* Blog Slider */}
        <div className="relative mt-8">
          <div className="flex justify-center gap-3">
            <div className="relative flex items-center justify-center">
              {/* Previous Button */}
              <button
                onClick={handlePrev}
                className="relative left-0 bg-white border border-gray-300 rounded-full shadow-md w-10 h-10 flex items-center justify-center hover:bg-gray-100 focus:outline-none mr-10"
              >
                &lt;
              </button>

              {/* Blog Cards */}
              <div className="flex justify-center gap-3 w-[950px]">
                {blogs.slice(currentIndex, currentIndex + 3).map((post, index) => (
                  <div key={index} className="bg-white rounded-lg shadow-lg overflow-hidden w-1/3">
                    {/* Image */}
                    <div className="relative w-full h-[200px]">
                      <Image
                        src={post.cover_image_url || noImage.src}
                        alt={post.title}
                        layout="fill"
                        objectFit="cover"
                        className="rounded-t-lg"
                      />
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-gray-800">{post.title}</h3>
                      <p className="text-sm text-gray-600 mt-2 line-clamp-3">{post.description}</p>
                      <Link
                        href={`/Myblogs/${post.sr_no}`}
                        className="text-blue-500 inline-flex items-center mt-4 text-sm font-medium"
                      >
                        Read More
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Next Button */}
              <button
                onClick={handleNext}
                className="relative right-0 bg-white border border-gray-300 rounded-full shadow-md w-10 h-10 flex items-center justify-center hover:bg-gray-100 focus:outline-none ml-10"
              >
                &gt;
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BlogSlider;