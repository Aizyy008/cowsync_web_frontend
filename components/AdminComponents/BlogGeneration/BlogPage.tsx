import React from "react";
import { Blog } from "../../../types/types";
import noImage from '../../../assets/no-blog.jpg';

interface Section {
  heading: string;
  content: string;
}

interface ActiveBlogsPageProps {
  blogs: Blog[];
}

const ActiveBlogsPage: React.FC<ActiveBlogsPageProps> = ({ blogs }) => {
  // Filter active blogs
  const activeBlogs = blogs.filter((blog) => blog.is_active);

  return (
    <div className="bg-gray-100 min-h-screen p-8">
      <h1 className="text-3xl font-bold text-center mb-8">Active Blogs</h1>
      {activeBlogs.length === 0 ? (
        <p className="text-center text-gray-500">No active blogs available.</p>
      ) : (
        activeBlogs.map((blog) => (
          <div
            key={blog.sr_no}
            className="bg-white rounded-lg shadow-md mb-8 overflow-hidden"
          >
            {/* Cover Image */}
            {blog.cover_image && (
              <img
              src={
                typeof blog.cover_image === "string" && blog.cover_image.trim()
                  ? blog.cover_image
                  : noImage.src // Fallback image
              }
                alt={blog.title}
                className="w-full h-64 object-cover"
              />
            )}

            {/* Blog Content */}
            <div className="p-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                {blog.title}
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                {new Date(blog.date).toLocaleString()}
              </p>
              <p className="text-lg text-gray-700 mb-4">{blog.description}</p>

              {/* Blog Sections */}
              {blog.sections.map((section, index) => (
                <div key={index} className="mb-4">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    {section.heading}
                  </h3>
                  <p className="text-gray-700">{section.content}</p>
                </div>
              ))}
            </div>

            {/* Horizontal Separator */}
            <hr className="border-gray-200 mt-4" />
          </div>
        ))
      )}
    </div>
  );
};

export default ActiveBlogsPage;
