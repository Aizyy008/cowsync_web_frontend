"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { toast, Toaster } from 'react-hot-toast';
import noImage from "@/assets/no-blog.jpg";
import Header from "@/components/LandingPageComponents/Header";
import Footer from "@/components/LandingPageComponents/Footer";

interface BlogSection {
  heading: string;
  content: string;
}

interface Blog {
  sr_no: number;
  title: string;
  description: string;
  sections: BlogSection[];
  cover_image_url: string | null;
  date: string;
  is_active: boolean;
}

const formatContent = (content: string) => {
  const lines = content.split('\n');
  const formattedContent = [];
  let currentBlock: string[] = [];

  lines.forEach((line) => {
    if (line.includes('*')) {
      if (currentBlock.length > 0) {
        formattedContent.push(
          <p key={formattedContent.length}>{currentBlock.join(' ')}</p>
        );
        currentBlock = [];
      }
      currentBlock.push(line);
    } else {
      currentBlock.push(line);
    }
  });

  if (currentBlock.length > 0) {
    formattedContent.push(
      <p key={formattedContent.length}>{currentBlock.join(' ')}</p>
    );
  }

  return formattedContent;
};

const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

const BlogPage: React.FC = () => {
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    const fetchBlogDetails = async () => {
      const blogId = params!.id;

      if (typeof window !== "undefined" && blogId) {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-blog-record/blog/${blogId}/`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
              },
            }
          );

          if (!response.ok) {
            throw new Error("Failed to fetch blog record");
          }

          const data = await response.json();

          if (!data.is_active) {
            toast.error("This blog is not currently available.");
            return;
          }

          const blogData: Blog = {
            sr_no: data.sr_no,
            title: data.title || "Untitled Blog",
            description: data.description || "No description provided.",
            sections: data.sections || [], 
            cover_image_url: data.cover_image_url || null,
            date: data.date || new Date().toISOString(),
            is_active: data.is_active ?? true,
          };

          setBlog(blogData);
          setLoading(false);
        } catch (error) {
          console.error("Error fetching blog details:", error);
          toast.error("Failed to fetch blog details");
          setLoading(false);
        }
      }
    };

    fetchBlogDetails();
  }, [params!.id]);

  if (loading) {
    return (
      <>
        <Header />
        <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="animate-pulse">
            <div className="w-24 h-24 bg-blue-300 rounded-full mx-auto mb-4"></div>
            <p className="text-center text-xl text-blue-600">Loading Blog...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (!blog) {
    return (
      <>
        <Header />
        <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-red-50 to-red-100 text-center">
          <div className="bg-white p-12 rounded-xl shadow-2xl">
            <h2 className="text-3xl font-bold text-red-600 mb-4">Blog Not Found</h2>
            <p className="text-gray-600">The blog you are looking for does not exist or has been removed.</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-16 px-4">
        <Toaster position="top-right" />
        
        <div className="max-w mx-12 bg-white rounded-2xl overflow-hidden shadow-2xl border border-gray-100 transition-all duration-300 hover:shadow-xl">
          {/* Blog Header Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 opacity-70"></div>
            <div className="relative z-10 p-8 text-white">
              <h2 className="text-4xl font-extrabold mb-4 tracking-tight">{blog.title}</h2>
              <p className="text-xl opacity-90 mb-4">{blog.description}</p>
              
              <div className="flex items-center space-x-6 mt-6">
                <div className="flex items-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>{formatDate(blog.date)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{blog.is_active ? "Active" : "Inactive"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Blog Image */}
          <div className="w-full h-96 overflow-hidden">
            <img
              src={blog.cover_image_url || noImage.src}
              alt={blog.title}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            />
          </div>

          {/* Blog Content Sections */}
          <div className="p-8 space-y-6">
            {blog.sections.map((section, index) => (
              <div 
                key={index} 
                className="bg-gray-50 p-6 rounded-xl border-l-4 border-blue-500 shadow-md transition-all duration-300 hover:shadow-lg"
              >
                <h3 className="text-2xl font-semibold text-gray-800 mb-3 border-b pb-2 border-gray-200">
                  {section.heading}
                </h3>
                <div className="text-gray-700 leading-relaxed">
                  {formatContent(section.content)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default BlogPage;