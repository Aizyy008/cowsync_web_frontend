import React from "react";
import noImage from '../../../assets/no-blog.jpg';

interface Blog {
  title: string;
  description: string;
  sections: { heading: string; content: string }[];
  cover_image: File | string | null; // Base64 or URL
  cover_image_url: string | null; // URL of the image
  date: string;
  is_active: boolean;
}

interface ViewBlogModalProps {
  blog: Blog;
  onClose: () => void;
}

const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

const ViewBlog: React.FC<ViewBlogModalProps> = ({ blog, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
    <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all w-[950px] p-6 mt-2 mb-2 relative">
      {/* Content of the modal */}
      <div className="flex items-center space-x-6 pb-12"> {/* Added padding-bottom */}
        <div className="flex justify-center items-center w-1/4">
        <img
            src={
              blog.cover_image_url != null ? blog.cover_image_url : noImage.src
            }
            alt={blog.title}
            className="w-full h-40 object-cover rounded-md"
          />
        </div>
        <div className="w-3/4">
          <h2 className="text-3xl font-bold mb-4">{blog.title}</h2>
          <p className="text-lg text-gray-700 mb-4">{blog.description}</p>
          {/* <div className="space-y-6">
            {blog.sections.map((section, index) => (
              // <div key={index}>
              //   <h3 className="text-xl font-semibold text-gray-800 mb-2">
              //     {section.heading}
              //   </h3>
              //   <p className="text-gray-700">{section.content}</p>
              // </div>
            ))}
          </div> */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <strong>Date:</strong> <span>{formatDate(blog.date)}</span>
            </div>
            <div>
              <strong>Status:</strong>{" "}
              <span>{blog.is_active ? "Active" : "Inactive"}</span>
            </div>
          </div>
        </div>
      </div>
  
      {/* Close button at the bottom-right corner of the page */}
      <div className="absolute bottom-4 right-4">
        <button
          onClick={onClose}
          className="bg-blue-600 text-white font-medium px-4 py-2 rounded-lg transition duration-200 hover:bg-blue-700 shadow-md"
        >
          Close
        </button>
      </div>
    </div>
  </div>
  
  );
};

export default ViewBlog;