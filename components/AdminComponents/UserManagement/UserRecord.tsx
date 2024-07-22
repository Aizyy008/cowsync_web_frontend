"use client";
import React, { useEffect, useState } from 'react';
import AdminSidebar from '../../AdminSidebar';
import AddUserModal from "../UserManagement/AddUserModal";
import UserList from '../UserManagement/UserList';
import { User } from '../../../types/types';
import Header from '../../Header';
import ImportCsvButton from '../../ImportCsvButton';
import ExportCsvButton from '../../ExportCsvButton';
import Papa from 'papaparse';
import CustomButton from '../../CustomButtons';
import ViewUser from './ViewUser'; 

const UserRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  useEffect(() => {
    fetchUserRecords();
  }, []);


  const addUser = (newUser: User) => {
    setUsers([...users, newUser]);
    setIsModalOpen(false);
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const fetchSpecificUserRecord = async (id:number)=>{

    alert("User ID: "+id);
    try{
        const response = await fetch(`http://127.0.0.1:8000/check-user/${id}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
  
        alert("Record is fetched");
        const data = await response.json();
        setViewingUser(data);
        return data;
    }catch(e){
      console.log("Failed to fetch: ", e);
    }
  }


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


  const editUser = (updatedUser: User) => {
    const updatedUserList = users.map((u) =>
      u.id === updatedUser.id ? { ...u, ...updatedUser } : u
    );
    setUsers(updatedUserList);
    setEditingUser(null);
    setIsModalOpen(false);
  };

  
  const deleteUser = (id: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteSpecificUserRecord(id);
    }
  };


  const deleteSpecificUserRecord = async (id: number) =>{
    alert("User ID: "+id);
    
    try {
      const response = await fetch(`http://127.0.0.1:8000/delete-user/${id}/`,{
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      setUsers(users.filter(u => Number(u.id) !== id));
      alert("Record is deleted successfully");
    
    } catch (e) {
      console.error("Failed to delete user record:", e);
    }
  }; 

  const handleEditUser = (u: User) => {
    setEditingUser(u);
    setIsModalOpen(true);
  };

  const handleViewUser = (id:number) => {
    fetchSpecificUserRecord(id);
    setIsViewModalOpen(true);
  };

  const searchTermString = searchTerm.toLowerCase();

  const filteredUsers = users.filter((u) => {
    const fullName = (u.first_name + " " + u.last_name).toLowerCase();
    const username = u.username;
    const phoneNoString = u.contact_no?.toString() || '';
  
    return fullName.includes(searchTermString) ||
      username.includes(searchTermString) ||
      phoneNoString.includes(searchTermString);
  });
  

  const handleImportCsv = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const importedUsers = results.data as User[];
          setUsers(importedUsers);
        },
        error: (error) => {
          console.error("Error importing CSV:", error);
        },
      });
    }
  };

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

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(Number(event.target.value));
    setCurrentPage(1);
  };

  const handleSelectRow = (id: string) => {
    setSelectedRows((prevSelectedRows) =>
      prevSelectedRows.includes(id)
        ? prevSelectedRows.filter((rowId) => rowId !== id)
        : [...prevSelectedRows, id]
    );
  };

  const handleBulkDelete = () => {
    if (window.confirm('Are you sure you want to delete selected users?')) {
      selectedRows.forEach((id) => deleteUser(Number(id)));
      setSelectedRows([]);
    }
  };

  const totalItems = filteredUsers.length;
  const indexOfLastItem = currentPage * rowsPerPage;
  const indexOfFirstItem = indexOfLastItem - rowsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(totalItems / rowsPerPage);

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <AdminSidebar />
      <div className="flex flex-col w-full">
        <Header />

        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <ExportCsvButton handleExport={handleExportCsv} />
            <ImportCsvButton handleImport={handleImportCsv} />
          </div>
          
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
            <select
              value={rowsPerPage}
              onChange={handleChangeRowsPerPage}
              className="bg-white border border-gray-300 p-2 rounded"
            >
              <option value={5}>5 rows per page</option>
              <option value={10}>10 rows per page</option>
              <option value={15}>15 rows per page</option>
              <option value={20}>20 rows per page</option>
            </select>
            {selectedRows.length > 0 && (
              <CustomButton
                title="Delete Selected"
                containerStyles="bg-red-500 text-white p-2 rounded"
                handleClick={handleBulkDelete}
              />
            )}
          </div>
        </div>

        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <UserList 
            user={currentItems} 
            editUser={handleEditUser} 
            deleteUser={(id:number) => deleteUser(id)}
            viewUser={handleViewUser}
            selectedRows={selectedRows}
            handleSelectRow={handleSelectRow}
            rowsPerPage={rowsPerPage}
            handleChangeRowsPerPage={handleChangeRowsPerPage}
            totalItems={totalItems}
            indexOfFirstItem={indexOfFirstItem}
            indexOfLastItem={indexOfLastItem}
            currentPage={currentPage}
            totalPages={totalPages}
            nextPage={nextPage}
            prevPage={prevPage}
            handleBulkDelete={handleBulkDelete}
          />
        </div>

        <AddUserModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          addUser={addUser}
          editUser={editUser}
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
}

export default UserRecord;
