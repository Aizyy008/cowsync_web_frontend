"use client";
import React, { useState } from 'react';
import AdminSidebar from '../../AdminSidebar';
import AddVetDoctorModal from "../VeterinaryDoctorManagement/AddVetDoctor";
import VetDoctorList from '../VeterinaryDoctorManagement/VetDoctorList';
import { VetDoctor } from '../../../types/types';
import Header from '../../Header';
import ImportCsvButton from '../../ImportCsvButton';
import ExportCsvButton from '../../ExportCsvButton';
import Papa from 'papaparse';
import CustomButton from '../../CustomButtons';
import ViewVetDoctor from './ViewVetDoctor'; 

const VetDoctorRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [VetDoctors, setVetDoctors] = useState<VetDoctor[]>([]);
  const [editingVetDoctor, setEditingVetDoctor] = useState<VetDoctor | null>(null);
  const [viewingVetDoctor, setViewingVetDoctor] = useState<VetDoctor | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const addVetDoctor = (newVetDoctor: VetDoctor) => {
    setVetDoctors([...VetDoctors, newVetDoctor]);
    setIsModalOpen(false);
  };

  const handleAddVetDoctor = () => {
    setEditingVetDoctor(null);
    setIsModalOpen(true);
  };

  const editVetDoctor = (updatedVetDoctor: VetDoctor) => {
    const updatedVetDoctorList = VetDoctors.map((u) =>
      u.id === updatedVetDoctor.id ? { ...u, ...updatedVetDoctor } : u
    );
    setVetDoctors(updatedVetDoctorList);
    setEditingVetDoctor(null);
    setIsModalOpen(false);
  };

  const deleteVetDoctor = (id: string) => {
    if (window.confirm('Are you sure you want to delete this VetDoctor?')) {
      setVetDoctors(VetDoctors.filter((u) => u.id !== id));
    }
  };

  const handleEditVetDoctor = (u: VetDoctor) => {
    setEditingVetDoctor(u);
    setIsModalOpen(true);
  };

  const handleViewVetDoctor = (u: VetDoctor) => {
    setViewingVetDoctor(u);
    setIsViewModalOpen(true);
  };

  const filteredVetDoctors = VetDoctors.filter((u) =>
    u.id.includes(searchTerm) ||
    (u.fullName && u.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (u.phoneNo?.toString() && u.phoneNo.toString().includes(searchTerm))
  );

  const handleImportCsv = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const importedVetDoctors = results.data as VetDoctor[];
          setVetDoctors(importedVetDoctors);
        },
        error: (error) => {
          console.error("Error importing CSV:", error);
        },
      });
    }
  };

  const handleExportCsv = () => {
    const csvData = Papa.unparse(VetDoctors);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'VetDoctors.csv');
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
    if (window.confirm('Are you sure you want to delete selected VetDoctors?')) {
      selectedRows.forEach((id) => deleteVetDoctor(id));
      setSelectedRows([]);
    }
  };

  const totalItems = filteredVetDoctors.length;
  const indexOfLastItem = currentPage * rowsPerPage;
  const indexOfFirstItem = indexOfLastItem - rowsPerPage;
  const currentItems = filteredVetDoctors.slice(indexOfFirstItem, indexOfLastItem);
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
            title="Add New VetDoctor"
            containerStyles="bg-blue-500 shadow-lg text-white hover:bg-blue-600 transition-colors duration-300 ease-in-out p-2 rounded"
            handleClick={handleAddVetDoctor}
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
          <VetDoctorList 
            VetDoctor={currentItems} 
            editVetDoctor={handleEditVetDoctor} 
            deleteVetDoctor={deleteVetDoctor}
            viewVetDoctor={handleViewVetDoctor}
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

        <AddVetDoctorModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          addVetDoctor={addVetDoctor}
          editVetDoctor={editVetDoctor}
          editingVetDoctor={editingVetDoctor}
        />
        {isViewModalOpen && viewingVetDoctor && (
          <ViewVetDoctor
            VetDoctor={viewingVetDoctor}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

export default VetDoctorRecord;
