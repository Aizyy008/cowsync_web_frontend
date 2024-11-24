"use client"
import React, { useEffect, useState } from "react";
import BlogForm from "./BlogForm";
import AdminSidebar from "../../AdminSidebar";
import Header from "../../Header";
import DynamicGrid from '../../DynamicTable';
import { FaPlus } from "react-icons/fa";
import { toast, Toaster } from 'react-hot-toast';
import Swal from "sweetalert2";
import noImage from '../../../assets/no-farm.png';

type Blog = {
  srNo: number;
  title: string;
  description: string;
  sections: { heading: string; content: string }[];
  coverImage: File | null;
  date: string;
  isActive: boolean;
};

const Blogs: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingBlog, setViewingBlog] = useState<Blog | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const handleAddBlog = () => {
    setSelectedBlog(null);
    setShowForm(true);
    
  };

  const handleEditBlog = (srNo: number) => {
    const blogToEdit = blogs.find((blog) => blog.srNo === srNo);
    setSelectedBlog(blogToEdit || null);
    setShowForm(true);
  };

  const handleSaveBlog = (blog: Blog) => {
    if (selectedBlog) {
      setBlogs((prevBlogs) =>
        prevBlogs.map((b) => (b.srNo === blog.srNo ? blog : b))
      );
    } else {
      setBlogs((prevBlogs) => [...prevBlogs, blog]);
    }
    setShowForm(false);
  };

  const handleDeleteBlog = (srNo: number) => {
    setBlogs((prevBlogs) => prevBlogs.filter((blog) => blog.srNo !== srNo));
  };

  const toggleActiveStatus = (srNo: number) => {
    setBlogs((prevBlogs) =>
      prevBlogs.map((blog) =>
        blog.srNo === srNo ? { ...blog, isActive: !blog.isActive } : blog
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
            const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-Blog-records/`);    
            
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setBlogs(data);
          } catch (error) {
            toast.dismiss();
            toast.error("Server error: Failed to fetch Blog records.");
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
            const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-Blog/${srNo}/`, {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
              }
            });
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }
            toast.dismiss();
            toast.success("Blog record deleted successfully.");
            
            // Update Blogs state directly
            setBlogs(prevBlogs => prevBlogs.filter(u => u.srNo !== srNo));
            window.location.reload();
            fetchBlogRecords();
      
          } catch (e) {
            toast.dismiss();
            toast.error("Failed to delete Blog record.");
            console.error("Failed to delete Blog record:", e);
          }
        }
      };

      const handleViewBlog = async (srNo: number) => {
        if (typeof window !== 'undefined') {
          try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-record/farm/${srNo}/`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json'
              }
            });
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setViewingBlog(data);
            
          } catch (e) {
            toast.dismiss();
            toast.error("Server error: Failed to fetch Farm record");
            console.error("Failed to fetch Farm record:", e);
          }
        }
      };

  // Column definitions for DynamicGrid
  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Image',
      field: 'Blog_image_url',
      cellRenderer: (params: any) => {
        const imageUrl = params.data.Blog_image_url || noImage.src;
        return (
          <img src={imageUrl} alt={params.data.breed} style={{ 
            width: '40px', 
            height: '40px', 
            objectFit: 'cover', 
            borderRadius: '50%'
          }} />
        );
      },
    },
    { headerName: 'ID', field: 'SrNo' },
    { headerName: 'Blog Title', field: 'title' },
    { headerName: 'Blog Description', field: 'description' },
    {
        headerName: 'Status',
        field: 'isActive',
        cellRenderer: (params: any) => (
          <span
            className={`${
              params.value ? 'text-green-500' : 'text-red-500'
            } font-semibold`}
          >
            {params.value ? 'Active' : 'Inactive'}
          </span>
        ),
      },
      {
        headerName: 'Actions',
        field: 'actions',
        cellRenderer: (params: any) => (
          <div className="space-x-2">
            <button
              onClick={() => handleEditBlog(params.data.srNo)}
              className="text-blue-500 hover:text-blue-700"
            >
              Edit
            </button>
            <button
              onClick={() => handleDeleteBlog(params.data.srNo)}
              className="text-red-500 hover:text-red-700"
            >
              Delete
            </button>
            <button
              onClick={() => toggleActiveStatus(params.data.srNo)}
              className={`${
                params.data.isActive ? 'text-yellow-500' : 'text-green-500'
              } hover:text-yellow-700`}
            >
              {params.data.isActive ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        ),
      },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
            <div className="sticky top-0 h-screen">
        <AdminSidebar />
      </div>
      <div className="flex flex-col w-full">
      <Header pageName='Blogs Record'/>
        <div className="bg-gray-100 p-6 pt-0 flex-grow">

     {/* Conditionally render Blog Form or DynamicGrid */}
{showForm ? (
  <BlogForm
    blog={selectedBlog}
    onSave={handleSaveBlog}
    onCancel={() => setShowForm(false)}
  />
) : (
  <div className="flex flex-col w-full">
    <DynamicGrid
      columnDefs={columnDefs}
      rowData={filteredBlogs}
      fetchRows={fetchBlogRecords}
      deleteRow={deleteSpecificBlogRecord}
      viewRow={handleViewBlog}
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

    </div>
    </div>
    </div>
  );
};


export default Blogs;
