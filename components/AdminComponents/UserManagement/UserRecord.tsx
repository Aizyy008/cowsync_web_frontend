"use client";
import React, { useEffect, useState } from 'react';
import AdminSidebar from '../../AdminSidebar';
import AddUserModal from "../UserManagement/AddUserModal";
import { User } from '../../../types/types';
import DynamicGrid from '../../DynamicTable';
import Header from '../../Header';
import ImportCsvButton from '../../ImportCsvButton';
import ExportCsvButton from '../../ExportCsvButton';
import Papa from 'papaparse';
import CustomButton from '../../CustomButtons';
import ViewUser from './ViewUser'; 
import { FaEye, FaTrash, FaEdit, FaPlus } from 'react-icons/fa';
import noImage from '../../../assets/no-image.png';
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
      const response = await fetch('http://127.0.0.1:8000/check-all-users-records/');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  };

  // Function to delete a user record
  const deleteUser = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/delete-user/${id}/`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        setUsers(users.filter(u => u.id !== id.toString()));
        fetchUserRecords();
      } catch (e) {
        console.error("Failed to delete user record:", e);
      }
    }
  };

  // Function to handle viewing a user record
  const handleViewUser = async (id: number) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/check-user/${id}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setViewingUser(data);
      setIsViewModalOpen(true);
    } catch (e) {
      console.error("Failed to fetch user record:", e);
    }
  };

  // Function to handle editing a user record
  const handleEditUser = async (id: number) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/check-user/${id}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setEditingUser(data);
      setIsModalOpen(true);
    } catch (e) {
      console.error("Failed to fetch user record:", e);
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

  // Function to handle CSV import
  const handleImportCsv = (data: any[]) => {
    setUsers(data);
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
        const imageUrl = typeof params.data.User_image === 'string'
          ? params.data.User_image
          : params.data.User_image
          ? params.data.User_image
          : '/path/to/default-image.png';

        return (
          <img src={params.data.user_image != "" ?  params.data.user_image : noImage.src} alt={params.data.first_name} style={{ width: '100px', height: 'auto' }} />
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
    { headerName: 'Phone No', field: 'contact_no' },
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
      <AdminSidebar />
      <div className="flex flex-col w-full">
        <Header />
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          
          <CustomButton
            title="Add New User"
            containerStyles="bg-blue-500 shadow-lg text-white hover:bg-blue-600 transition-colors duration-300 ease-in-out p-2 rounded"
            handleClick={handleAddUser}
          />
        </div>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-4 w-full">
            <input
              type="text"
              className="p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 w-full"
              placeholder="Search for anything..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <DynamicGrid
              columnDefs={columnDefs}
              rowData={filteredUsers}
              fetchRows={fetchUserRecords}
              deleteRow={deleteUser}
              viewRow={handleViewUser}
              onImportCsv={handleImportCsv}
          />
        </div>

        <AddUserModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          addUser={handleSaveUser}
          editUser={handleSaveUser}
          editingUser={editingUser}
        />
        {isViewModalOpen && viewingUser && (
          <ViewUser
            user={viewingUser}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
};

export default UserRecord;
