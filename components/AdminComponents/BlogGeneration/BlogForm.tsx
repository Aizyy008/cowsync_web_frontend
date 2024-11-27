import React, { useState, useEffect, useMemo, FormEvent } from "react";
import { Blog } from "../../../types/types";
import noImage from '../../../assets/no-blog.jpg';
import { toast, Toaster } from 'react-hot-toast';


type BlogFormProps = {
  // blog?: Blog | null; // Allow null
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addBlog: (blog: Blog) => void;
  editBlog: (blog: Blog) => void;
  editingBlog: Blog | null;
  setEditingBlog: React.Dispatch<React.SetStateAction<Blog | null>>;
};
const BlogForm: React.FC<BlogFormProps> = ({ isModalOpen, setIsModalOpen, addBlog, editBlog, editingBlog, setEditingBlog }) => {
  const initialBlogState: Blog = useMemo(
    () => ({
      sr_no: 121,
      title: "",
      description: "",
      sections: [{ heading: "", content: "" }],
      cover_image: null,
      cover_image_url: "",
      date: new Date().toISOString().slice(0, 16),
      is_active: true,
    }),
    []
  );
  const [blog, setBlog] = useState<Blog>(initialBlogState);
  const [srNo, setSrNo] = useState(blog?.sr_no || Date.now()); // System-generated srNo based on timestamp
  const [title, setTitle] = useState(blog?.title || "");
  const [description, setDescription] = useState(blog?.description || "");
  const [sections, setSections] = useState(
    blog?.sections || [{ heading: "", content: "" }]
  );
  const [coverImage, setCoverImage] = useState<File | null>(
    blog?.cover_image instanceof File ? blog.cover_image : null
  );
  const [date, setDate] = useState(blog?.date || new Date().toISOString().slice(0, 16));
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);


  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  useEffect(() => {
    if (isModalOpen) {
      setErrors({});

      if (editingBlog) {
        setBlog({
          ...editingBlog,
          sr_no: editingBlog.sr_no || 100,
          title: editingBlog.title || "",
          description: editingBlog.description || "",
          sections: editingBlog.sections || [{ heading: "", content: "" }],
          cover_image: editingBlog.cover_image || noImage.src,
          date: formatDate(editingBlog.date) || formatDate(new Date().toISOString().slice(0, 16)),
          is_active: editingBlog.is_active || true,

        });
      } else {
        setBlog(initialBlogState);
        setCoverImage(null);
      }

      return () => {
        setBlog(initialBlogState);
        setErrors({});
      };
    }
  }, [editingBlog, isModalOpen, initialBlogState]);


  useEffect(() => {
    const now = new Date();
    const formattedDate = now.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    setDate(formattedDate);
  }, []);


  const validateForm = (blog: Blog) => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    if (!blog.title.trim()) {
      newErrors.title = "Title is required.";
      isValid = false;
    }
    if (!blog.description.trim()) {
      newErrors.description = "Description is required.";
      isValid = false;
    }
    if (blog.sections.length === 0) {
      newErrors.sections = "At least one section is required.";
      isValid = false;
    } else {
      blog.sections.forEach((section, index) => {
        if (!section.heading.trim()) {
          newErrors[`sections_heading_${index}`] = `Heading for section ${index + 1} is required.`;
          isValid = false;
        }
        if (!section.content.trim()) {
          newErrors[`sections_content_${index}`] = `Content for section ${index + 1} is required.`;
          isValid = false;
        }
        if (!section.heading.trim() || !section.content.trim()) {
          newErrors.sections = `Section contents (heading, content) are required.`;
          isValid = false;
        }
      });
    }
    // Validate cover image for adding new blogs
    if (!coverImage && !blog.cover_image_url && !editingBlog) {
      newErrors.coverImage = "Cover image is required.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };



  const addSection = () => {
    setBlog((prevBlog) => ({
      ...prevBlog,
      sections: [
        ...prevBlog.sections,
        { heading: "", content: "" }, // Default values for the new section
      ],
    }));
  };




  const updateSection = (index: number, field: string, value: string) => {
    const updatedSections = sections.map((section, i) =>
      i === index ? { ...section, [field]: value } : section
    );
    setSections(updatedSections);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCoverImage(e.target.files[0]);
    }
  };

  const addOrUpdateBlog = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
  
    // First, validate the form and only proceed if there are no errors
    if (!validateForm(blog) || loading) {
      return; // Stop further execution if validation fails or if form is already being submitted
    }
  
    setLoading(true); // Start loading state
  
    const formData = new FormData();
    const formattedDate = editingBlog
      ? (blog.date ? new Date(blog.date).toISOString().split('T')[0] : null)
      : new Date().toISOString().split('T')[0];
  
    // Initialize FormData
    formData.append("description", blog.description.trim());
    formData.append("title", blog.title.trim());
  
    // Append sections as a JSON string
    const sectionsArray = blog.sections.map((section) => ({
      heading: section.heading,
      content: section.content,
    }));
    formData.append("sections", JSON.stringify(sectionsArray));
  
    // Append the date and is_active fields
    formData.append("date", formattedDate || "");
    formData.append("is_active", "true");
  
    // Append the cover image (if it exists)
    if (coverImage) {
      formData.append("cover_image", coverImage);
    }
  
    try {
      const url = editingBlog
        ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-blog/${blog.sr_no}/`
        : `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-blog/`;
  
      const method = editingBlog ? "PUT" : "POST";
  
      // Make the request
      const response = await fetch(url, {
        method: method,
        body: formData,
      });
  
      if (response.ok) {
        const data = await response.json();
        toast.dismiss();
        if (editingBlog) {
          toast.success("Blog updated successfully!");
          editBlog(data); // Update state with the new data
        } else {
          toast.success("Blog added successfully!");
          addBlog(data); // Add new blog data
        }
  
        // Reset the form and close modal
        setTimeout(() => {
          setIsModalOpen(false); // Ensure modal closes
          setBlog(initialBlogState); // Reset form data
          setCoverImage(null); // Clear cover image state
          setErrors({}); // Reset form errors
          setLoading(false); // Reset loading state
          window.location.reload(); // Reload page if necessary
        }, 3000);
      } else {
        const data = await response.json();
        toast.dismiss();
        toast.error("Error submitting blog data.");
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      toast.dismiss();
      toast.error("Server error. Please try again later.");
      setLoading(false);
    }
  };
  
  if (!isModalOpen) return null;

  return (
    <div>
      {/* Form Heading */}
      <h2 className="text-2xl font-bold text-center mb-4">
        {editingBlog ? 'Edit Blog' : 'Add Blog'}
      </h2>

      <form
        onSubmit={addOrUpdateBlog}
        className="space-y-6 p-4 border mr-5 ml-5 rounded-lg mt-2 mb-5 bg-white"
        encType="multipart/form-data"
      >
        <div className="flex items-center">
          <label className="mr-5 font-medium">Serial No:</label>
          <span className="w-auto bg-gray-100 border p-2 rounded">{blog.sr_no}</span>
        </div>

        {/* Blog Title Input */}
        <div>
          <input
            type="text"
            value={blog.title}
            onChange={(e) => setBlog({ ...blog, title: e.target.value })}
            placeholder="Blog Title"
            className={`w-full p-2 border rounded ${errors.title ? 'border-red-300' : ''}`}
          />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
        </div>

        {/* Blog Description Input */}
        <div>
          <textarea
            value={blog.description}
            onChange={(e) => setBlog({ ...blog, description: e.target.value })}
            placeholder="Short Description"
            className={`w-full p-2 border rounded ${errors.description ? 'border-red-300' : ''}`}
            rows={3}
          />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
        </div>

        {/* Blog Sections */}
        {blog.sections.map((section, index) => (
          <div key={index} className="space-y-2 border p-4 rounded bg-gray-50">
            <div>
              <input
                type="text"
                value={section.heading}
                onChange={(e) =>
                  setBlog((prevBlog) => {
                    const updatedSections = [...prevBlog.sections];
                    updatedSections[index] = {
                      ...updatedSections[index],
                      heading: e.target.value,
                    };
                    return { ...prevBlog, sections: updatedSections };
                  })
                }
                placeholder={`Section Heading ${index + 1}`}
                className={`w-full p-2 mb-4 border rounded ${errors.sections ? 'border-red-300' : ''}`}
              />
              <textarea
                value={section.content}
                onChange={(e) =>
                  setBlog((prevBlog) => {
                    const updatedSections = [...prevBlog.sections];
                    updatedSections[index] = {
                      ...updatedSections[index],
                      content: e.target.value,
                    };
                    return { ...prevBlog, sections: updatedSections };
                  })
                }
                placeholder={`Section Content ${index + 1}`}
                className={`w-full p-2 border rounded ${errors.sections ? 'border-red-300' : ''}`}
                rows={4}

              />
              {errors.sections && <p className="text-red-500 text-xs mt-1">{errors.sections}</p>}
            </div>
            <button
              type="button"
              onClick={() =>
                setBlog((prevBlog) => ({
                  ...prevBlog,
                  sections: prevBlog.sections.filter((_, i) => i !== index), // Use index to remove the specific section
                }))
              }
              className="bg-red-500 text-white px-3 py-1 rounded mt-2"
            >
              Remove Section
            </button>
          </div>
        ))}



        {/* Add Section Button */}
        <button
          type="button"
          onClick={addSection}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Add Section
        </button>


        {/* Cover Image Upload */}
        <div>
          <label className="block font-medium mb-2">Cover Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="block w-full p-2 border rounded"
          />

          {/* Show the image preview */}
          {coverImage && (
            <div className="mt-2">
              {typeof coverImage === "string" ? (
                // If it's a URL, display the image
                <img
                  src={coverImage}
                  alt="Cover Image"
                  className="w-32 h-32 object-cover rounded"
                  style={{ maxWidth: "100%", height: "auto" }}
                />
              ) : coverImage instanceof File ? (
                // If it's a File, display the file as an image preview
                <img
                  src={URL.createObjectURL(coverImage)} // Create a temporary URL for the file
                  alt="Cover Image Preview"
                  className="w-32 h-32 object-cover rounded"
                  style={{ maxWidth: "100%", height: "auto" }}
                />
              ) : (
                <p>No cover image selected</p>
              )}
            </div>
          )}

          {/* If there’s an existing blog cover image URL */}
          {blog.cover_image_url && !coverImage && (
            <div className="mt-2">
              <p className="text-sm text-green-500">Current Cover Image:</p>
              <img
                src={blog.cover_image_url != null ? blog.cover_image_url : noImage.src}
                alt="Current Cover Image"
                className="w-32 h-32 object-cover rounded"
              />
            </div>
          )}

          {/* Display the file name or fallback text */}
          {coverImage && typeof coverImage !== "string" && (
            <p className="text-sm text-green-500 mt-2">
              {coverImage instanceof File ? coverImage.name : "No cover image"} selected
            </p>
          )}

          {/* Show the error if no cover image is selected and it's not an editing case */}
          {errors.coverImage && (
            <p className="text-sm text-red-500 mt-2">Cover image is required.</p>
          )}
        </div>



        {/* Date and Time */}
        <div>
          <label className="block font-medium mb-2">Date and Time</label>
          <input
            type="text"
            value={formatDate(blog.date)}
            readOnly
            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100"
          />
        </div>

        {/* Save and Cancel Buttons */}
        <div className="flex justify-end space-x-4 mt-4 mr-3">
          <button
            type="button"
            onClick={() => {
              setIsModalOpen(false)
              setErrors({});
            }}
            className="bg-gray-500 text-white px-4 py-2 rounded"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-green-500 text-white px-4 py-2 rounded"
          >
            {editingBlog ? 'Update Blog' : 'Add Blog'}
          </button>
        </div>
      </form>

      {/* Positioned Toaster */}
      <Toaster position="top-center" />
    </div>
  );
};

export default BlogForm;
