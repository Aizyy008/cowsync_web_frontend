"use client"
import React, { useEffect, useState } from "react";
import BlogForm from "./BlogForm";
import AdminSidebar from "../../AdminSidebar";
import Header from "../../Header";
import DynamicGrid from '../../DynamicTable';
import { toast, Toaster } from 'react-hot-toast';
import Swal from "sweetalert2";
import { FaEye, FaTrash, FaEdit, FaPlus } from 'react-icons/fa';
import noImage from '../../../assets/no-blog.jpg';
import { Blog } from "../../../types/types";
import ViewBlog from './ViewBlog'

const Blogs: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingBlog, setViewingBlog] = useState<Blog | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const handleAddBlog = () => {
    setSelectedBlog(null);
    setShowForm(true);

  };

  // Fetch cow records when component mounts
  useEffect(() => {
    if (typeof window !== 'undefined') {
      fetchBlogRecords();
    }
  }, []);

  const handleEditBlog = async (srNo: number) => {
    if (typeof window !== "undefined") {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-blog-record/blog/${srNo}/`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          toast.dismiss();
          toast.error("Failed to fetch blog record. Please try again later.");
        }

        const data = await response.json();
        // Ensure all required fields are mapped correctly
        setSelectedBlog({
          sr_no: data.sr_no,
          title: data.title || "Untitled Blog",
          description: data.description || "No description provided.",
          sections: data.sections || [], // Ensure sections is an array
          cover_image: data.cover_image || null, // Fallback for cover image
          cover_image_url: data.cover_image_url || null,
          date: data.date || new Date().toISOString(),
          is_active: data.is_active ?? true, // Default active status
        });
        setShowForm(true);

      } catch (e) {
        toast.dismiss();
        toast.error("Server error: Failed to fetch blog record");
        console.error("Failed to fetch blog record:", e);
      }
    }else{
      toast.dismiss();
      toast.error("Failed to fetch blog record. Please try again later.");
    }


  };

  const handleSaveBlog = (blog: Blog) => {
    setSelectedBlog(null);
    setShowForm(true);
    fetchBlogRecords(); // Refresh the cow records after saving
  };

  const toggleActiveStatus = (srNo: number) => {
    setBlogs((prevBlogs) =>
      prevBlogs.map((blog) =>
        blog.sr_no === srNo ? { ...blog, is_active: !blog.is_active } : blog
      )
    );
  }

  const filteredBlogs = blogs.filter((blog) => {
    const title = `${blog.title ?? ''}`.toLowerCase();
    const date = blog.date;
    return title.includes(searchTerm.toLowerCase()) || title.includes(searchTerm.toLowerCase());
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      fetchBlogRecords();
    }
  }, []);

  // Function to fetch Blog records
  const fetchBlogRecords = async () => {
    if (typeof window !== 'undefined') {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-blogs-records/`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setBlogs(data);
      } catch (error) {
        toast.dismiss();
        toast.error("Server error: Failed to fetch blog records.");
        console.error("Failed to fetch:", error);
      }
    }
  };

  // Function to delete a Blog record
  const deleteSpecificBlogRecord = async (srNo: number) => {
    const result = await Swal.fire({
      title: 'Are you sure to delete Blog record?',
      text: 'You won’t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-blog/${srNo}/`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        if (!response.ok) {
          toast.dismiss();
          toast.error("Failed to delete blog record. Please try again later.");
        }
        toast.dismiss();
        toast.success("Blog record deleted successfully.");

        // Update Blogs state directly
        setBlogs(prevBlogs => prevBlogs.filter(u => u.sr_no !== srNo));
        window.location.reload();
        fetchBlogRecords();

      } catch (e) {
        toast.dismiss();
        toast.error("Server error: Failed to delete blog record.");
        console.error("Failed to delete blog record:", e);
      }
    }
  };

  const handleViewBlog = async (srNo: number) => {


    if (typeof window !== "undefined") {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-blog-record/blog/${srNo}/`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          toast.dismiss();
          toast.error("Failed to fetch blog record. Please try again later.");
        }

        const data = await response.json();
        // Ensure all required fields are mapped correctly
        setViewingBlog({
          sr_no: data.sr_no,
          title: data.title || "Untitled Blog",
          description: data.description || "No description provided.",
          sections: data.sections || [], // Ensure sections is an array
          cover_image: data.cover_image || null, // Fallback for cover image
          cover_image_url: data.cover_image_url || null,
          date: data.date || new Date().toISOString(),
          is_active: data.is_active ?? true, // Default active status
        });

        setIsViewModalOpen(true);
      } catch (e) {
        toast.dismiss();
        toast.error("Server error: Failed to fetch blog record");
        console.error("Failed to fetch blog record:", e);
      }
    }
  };


  // Column definitions for DynamicGrid
  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Image',
      field: 'cover_image_url',
      cellRenderer: (params: any) => {
        const imageUrl = params.data.cover_image_url || noImage.src;
        return (
          <img src={imageUrl} alt={params.data.sr_no} style={{
            width: '40px',
            height: '40px',
            objectFit: 'cover',
            borderRadius: '50%'
          }} />
        );
      },
    },
    { headerName: 'ID', field: 'sr_no' },
    { headerName: 'Blog Title', field: 'title' },
    { headerName: 'Blog Description', field: 'description' },
    {
      headerName: 'Status',
      field: 'isActive',
      cellRenderer: (params: any) => {
        const blogStatus = params.data.is_active;

        const inActiveBlog = async (sr_no: number) => {
          try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/make-blog-inactive/blog/${sr_no}/`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({}),
            });

            if (!response.ok) {
              throw new Error('Failed to inactive blog. Try again later');
            }
            toast.dismiss();
            toast.success('Blog inactive successfully.');
            // setTimeout(() => {
            //   window.location.reload();
            // }, 2000);
            fetchBlogRecords(); // Refresh the users list
          } catch (error) {
            toast.dismiss();
            toast.error('Failed to inactive blog. Check your internet connection');
          }
        };

        const ActiveBlog = async (sr_no: number) => {
          try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/make-blog-active/blog/${sr_no}/`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({}),
            });

            if (!response.ok) {
              throw new Error('Failed to active blog. Try again later');
            }
            toast.success('Blog active successfully.');

            fetchBlogRecords(); // Refresh the users list
          } catch (error) {
            toast.dismiss();
            toast.error('Failed to active blog. Check your internet connection.');
          }
        };

        return (
          <div className="flex items-center space-x-2 mt-1">
            {blogStatus ?  (
              <button
                onClick={() => inActiveBlog(params.data.sr_no)}
                className="text-sm px-3 py-1 rounded border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition"
              >
                InActive
              </button>
            ) : (
              <button
                onClick={() => ActiveBlog(params.data.sr_no)}
                className="text-sm px-3 py-1 rounded border border-green-500 text-green-500 hover:bg-green-500 hover:text-white transition"
              >
                Active
              </button>
            )}
          </div>
        );
      },
    },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: (params: any) => (
        <>
          <button onClick={() => handleViewBlog(params.data.sr_no)} className="text-blue-500 hover:text-blue-700 mr-2">
            <FaEye />
          </button>
          <button onClick={() => handleEditBlog(params.data.sr_no)} className="text-yellow-500 hover:text-yellow-700 mr-2">
            <FaEdit />
          </button>
          <button onClick={() => deleteSpecificBlogRecord(params.data.sr_no)} className="text-red-500 hover:text-red-700">
            <FaTrash />
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <div className="sticky top-0 h-screen">
        <AdminSidebar />
      </div>
      <div className="flex flex-col w-full">
        <Header pageName="Blogs Record" />
        <div className="bg-gray-100 p-6 pt-0 flex-grow">

          {/* Conditionally render Blog Form or DynamicGrid */}
          {showForm ? (
            <BlogForm
              // blog={selectedBlog}
              isModalOpen={showForm}
              setIsModalOpen={setShowForm}
              addBlog={handleSaveBlog}
              editBlog={handleSaveBlog}
              editingBlog={selectedBlog}
              setEditingBlog={setSelectedBlog}
            />
          ) : (
            <div className="flex flex-col w-full">
              <DynamicGrid
                columnDefs={columnDefs}
                rowData={filteredBlogs}
                fetchRows={fetchBlogRecords}
                deleteRow={deleteSpecificBlogRecord}
                viewRow={handleViewBlog}  // View blog handler
                entityType="Blog"
                heading="Blog Record"
                fileName="BlogsRecord"
                addButton={
                  <button
                    onClick={handleAddBlog}
                    className="bg-sky-800 hover:bg-sky-600 text-white text-xm p-1 rounded text-sm cursor-pointer liquid-button"
                  >
                    <FaPlus className="inline-block mr-1 p-1 rounded text-lg cursor-pointer" /> Add New Blog
                  </button>
                }
              />
            </div>
          )}

          {/* Conditionally render ViewBlog modal */}
          {isViewModalOpen && viewingBlog && (
            <ViewBlog
              blog={viewingBlog}
              onClose={() => setIsViewModalOpen(false)}
            />
          )}

        </div>
      </div>
    </div>
  );
};


export default Blogs;
