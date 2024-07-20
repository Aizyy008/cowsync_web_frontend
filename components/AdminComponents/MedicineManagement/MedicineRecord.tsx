"use client";
import React, { useEffect, useState } from 'react';
import AdminSidebar from '../../AdminSidebar';
import AddMedicineModal from "../MedicineManagement/AddMedicineModal";
import MedicineList from '../MedicineManagement/MedicineList';
import { Medicine } from '../../../types/types';
import Header from '../../Header';
import ImportCsvButton from '../../ImportCsvButton';
import ExportCsvButton from '../../ExportCsvButton';
import Papa from 'papaparse';
import CustomButton from '../../CustomButtons';
import ViewMedicine from './ViewMedicine'; 

const MedicineRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [viewingMedicine, setViewingMedicine] = useState<Medicine | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);


  useEffect(() => {
    fetchMedicineRecords();
  }, []);

  
  const addMedicine = (newMedicine: Medicine) => {
    
    setMedicines([...medicines, newMedicine]);
    setIsModalOpen(false);
  };

  const handleAddMedicine = () => {
    setEditingMedicine(null);
    
    setIsModalOpen(true);
  };

  // const fetchMedicinesRecordByMedicinesID = async (medicineID: number) => {
  //   alert("Medicine ID: "+medicineID);
    
  //   try {
  //     const response = await fetch(`http://127.0.0.1:8000/check-medicine-record/${medicineID}/`);
  //     if (!response.ok) {
  //       throw new Error(`HTTP error! status: ${response.status}`);
  //     }
  //     alert("Record is fetched");
  //     const data = await response.json();
  //     se(data);
  //   } catch (e) {
  //     console.error("Failed to fetch farm record:", e);
  //   }
  // };
  
  const editMedicine = (updatedMedicine: Medicine) => {
    const updatedMedicineList = medicines.map((m) =>
      m.medicine_name === updatedMedicine.medicine_name ? { ...m, ...updatedMedicine } : m
    );
    setMedicines(updatedMedicineList);
    setEditingMedicine(null);
    setIsModalOpen(false);
  };

  const deleteMedicine = (id: string) => {
    if (window.confirm('Are you sure you want to delete this medicine?')) {
      setMedicines(medicines.filter((m) => Number(id) !== Number(id)));
    }
  };

  const handleEditMedicine = (m: Medicine) => {
    setEditingMedicine(m);
    setIsModalOpen(true);
  };

  const handleViewMedicine = (m: Medicine) => {
    setViewingMedicine(m);
    setIsViewModalOpen(true);
  };

  const filteredMedicines = medicines.filter((m) =>
    m.medicine_name.toString().includes(searchTerm) ||    (m.medicine_name && m.medicine_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (m.medicine_name && m.medicine_name.toString().includes(searchTerm))
  );

  const handleImportCsv = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const importedMedicines = results.data as Medicine[];
          setMedicines(importedMedicines);
        },
        error: (error) => {
          console.error("Error importing CSV:", error);
        },
      });
    }
  };

  const fetchMedicineRecords = async() => {
    try{
      const response = await fetch('http://127.0.0.1:8000/check-medicines-record/');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setMedicines(data);
    }catch(e){
      console.error('Error fetching medicine records:', e);
    }
  }


  const handleExportCsv = () => {
    const csvData = Papa.unparse(medicines);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'medicines.csv');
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
    if (window.confirm('Are you sure you want to delete selected medicines?')) {
      selectedRows.forEach((id) => deleteMedicine(id));
      setSelectedRows([]);
    }
  };

  const totalItems = filteredMedicines.length;
  const indexOfLastItem = currentPage * rowsPerPage;
  const indexOfFirstItem = indexOfLastItem - rowsPerPage;
  const currentItems = filteredMedicines.slice(indexOfFirstItem, indexOfLastItem);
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
            title="Add New Medicine"
            containerStyles="bg-blue-500 shadow-lg text-white hover:bg-blue-600 transition-colors duration-300 ease-in-out p-2 rounded"
            handleClick={handleAddMedicine}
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
          <MedicineList 
            Medicine={currentItems} 
            editMedicine={handleEditMedicine} 
            deleteMedicine={deleteMedicine}
            viewMedicine={handleViewMedicine}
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

        <AddMedicineModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          addMedicine={addMedicine}
          editMedicine={editMedicine}
          editingMedicine={editingMedicine}
        />
        {isViewModalOpen && viewingMedicine && (
          <ViewMedicine
            Medicine={viewingMedicine}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

export default MedicineRecord;
