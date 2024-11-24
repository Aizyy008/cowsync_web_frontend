"use client";

import React, { useEffect, useState } from 'react';
import AdminSidebar from '../../AdminSidebar';
import AddUserModal from "../UserManagement/AddUserModal";
import { User } from '../../../types/types';
import DynamicGrid from '../../DynamicTable';
import Header from '../../Header';
import Papa from 'papaparse';
import ViewUser from './ViewUser'; 
import { FaEye, FaTrash, FaEdit, FaPlus } from 'react-icons/fa';
import noImage from '../../../assets/no-user-image.png';
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';
import Swal from 'sweetalert2';
import { Alert } from '@mui/material';



const UserRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch user records when component mounts
  useEffect(() => {
    fetchUserRecords();
  }, []);

  // Function to fetch user records
  const fetchUserRecords = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-all-users-records/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      toast.dismiss();
      toast.error("Failed to fetch users record. Please check your internet connection.");
    }
  };

  // Function to delete a user record
  const deleteUser = async (id: number) => {
    const result = await Swal.fire({
      title: 'Are you sure to delete user record?',
      text: 'You won’t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });
    if(result.isConfirmed){
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-user/${id}/`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        setUsers(users.filter(u => u.id !== id.toString()));
        setTimeout(() => {
          window.location.reload();
          fetchUserRecords(); // Refresh records after deletion
        }, 3000); // Delay of 2 seconds

      } catch (e) {
        toast.dismiss();
        toast.error("Failed to delete user record. Please check your internet connection.");
      }
    }
  };

  // Function to handle viewing a user record
  const handleViewUser = async (id: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-user/${id}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setViewingUser(data);
      setIsViewModalOpen(true);
    } catch (e) {
      toast.dismiss();
      toast.error("Failed to fetch user record. Please check your internet connection.")
    }
  };

  // Function to handle editing a user record
  const handleEditUser = async (id: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-user/${id}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setEditingUser(data);
      setIsModalOpen(true);
    } catch (e) {
      toast.dismiss();
      toast.error("Failed to fetch user record. Please check your internet connection.");
    }
  };

  // Function to open the add user modal
  const handleAddUser = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  // Function to save user and refresh records
  const handleSaveUser = () => {
    fetchUserRecords(); // Refresh the user records after saving
  };

  // Function to handle CSV export
  const handleExportCsv = () => {
    const csvData = Papa.unparse(users);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'users.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter users based on search term
  const filteredUsers = users.filter((user) => {
    const fullName = (user.first_name + " " + user.last_name).toLowerCase();
    const username = user.username.toLowerCase();
    const phoneNoString = user.contact_no?.toString() || '';
  
    return fullName.includes(searchTerm.toLowerCase()) ||
      username.includes(searchTerm.toLowerCase()) ||
      phoneNoString.includes(searchTerm.toLowerCase());
  });

  // Column definitions for DynamicGrid
  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Image',
      field: 'User_image',
      cellRenderer: (params: any) => {
        const imageUrl = params.data.user_image_url;
        const imageUrlWithTimestamp = `${imageUrl}?t=${new Date().getTime()}`;
        
        return (
          <img
            src={imageUrl != null ? imageUrl : noImage.src}
            alt={params.data.first_name}
            className="w-[40px] h-[40px] object-cover rounded-full"
          />
        );
      },
    },
    { headerName: 'ID', field: 'id' },
    {
      headerName: 'Full Name',
      field: 'full_name',
      valueGetter: (params: any) => `${params.data.first_name} ${params.data.last_name}`,
    },
    { headerName: 'Role', field: 'role' },
    { headerName: 'Email', field: 'email' },
    { headerName: 'User Name', field: 'username' },
    { headerName: 'Phone No', field: 'contact_no' },
    {
      headerName: 'Status',
      field: 'is_blocked',
      cellRenderer: (params: any) => {
        const userStatus = params.data.is_blocked;
    
        const blockUser = async (id: number) => {
          try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/make-user-block/${id}/`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({}),
            });
    
            if (!response.ok) {
              throw new Error('Failed to block user. Try again later');
            }
            toast.dismiss();
            toast('User blocked successfully.');
            // setTimeout(() => {
            //   window.location.reload();
            // }, 2000);
            fetchUserRecords(); // Refresh the users list
          } catch (error) {
            toast.dismiss();
            toast.error('Failed to block user. Check your internet connection');
          }
        };

        const UnblockUser = async (id: number) => {
          try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/make-user-unblock/${id}/`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({}),
            });
    
            if (!response.ok) {
              throw new Error('Failed to unblock user. Try again later');
            }
            toast.success('User unblocked successfully.');
            
            fetchUserRecords(); // Refresh the users list
          } catch (error) {
            toast.dismiss();
            toast.error('Failed to unblock user. Check your internet connection.');
          }
        };
    
        return (
          <div className="flex items-center space-x-2 mt-1">
            {userStatus ? (
              <button
                onClick={() => UnblockUser(params.data.id)}
                className="text-sm px-3 py-1 rounded border border-green-500 text-green-500 hover:bg-green-500 hover:text-white transition"
              >
                Active
              </button>
            ) : (
              <button
                onClick={() => blockUser(params.data.id)}
                className="text-sm px-3 py-1 rounded border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition"
              >
                Block
              </button>
            )}
          </div>
        );
      },
    },
    
    
    { headerName: 'Date Of Registration', field: 'date_of_registration' },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: (params: any) => (
        <>
          <button onClick={() => handleViewUser(params.data.id)} className="text-blue-500 hover:text-blue-700 mr-2">
            <FaEye />
          </button>
          <button onClick={() => handleEditUser(params.data.id)} className="text-yellow-500 hover:text-yellow-700 mr-2">
            <FaEdit />
          </button>
          <button onClick={() => deleteUser(params.data.id)} className="text-red-500 hover:text-red-700">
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
      <Header pageName='Users Record'/>
      
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <DynamicGrid
              columnDefs={columnDefs}
              rowData={filteredUsers}
              fetchRows={fetchUserRecords}
              deleteRow={deleteUser}
              viewRow={handleViewUser}
              entityType="User" 
              heading="Users Record"
              fileName= "UsersRecord"
              addButton={
                <button
                  onClick={() => {
                    setEditingUser(null);
                    setIsModalOpen(true);
                  }}
                  className="bg-sky-800 hover:bg-sky-600 text-white   text-xm p-1  rounded text-sm cursor-pointer liquid-button"
                >
                  <FaPlus className="inline-block mr-1 p-1 rounded text-lg cursor-pointer" /> Add New User 
                </button>
              }
          />
        </div>

        <AddUserModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          addUser={handleSaveUser}
          editUser={handleSaveUser}
          editingUser={editingUser}
          setEditingUser={setEditingUser}
        />
        {isViewModalOpen && viewingUser && (
          <ViewUser
            user={viewingUser}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
      <Toaster position="top-center" />
    </div>
  );
};

export default UserRecord;
