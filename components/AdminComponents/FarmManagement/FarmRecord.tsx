"use client";
import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../AdminSidebar';
import FarmList from '../FarmManagement/FarmList';
import { Farm } from '../../../types/types';
import Header from '../../Header';
import ImportCsvButton from '../../ImportCsvButton';
import ExportCsvButton from '../../ExportCsvButton';
import Papa from 'papaparse';
import CustomButton from '../../CustomButtons';
import ViewFarm from './ViewFarm';

const FarmRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [viewingFarm, setViewingFarm] = useState<Farm | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  useEffect(() => {
    fetchFarmRecords();
  }, []);

  const fetchFarmRecords = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/check-farm-records/');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setFarms(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  };

  const deleteFarm = (farmID: number) => {
    if (window.confirm('Are you sure you want to delete this farm?')) {
      deleteSpecificFarmRecord(farmID);  
    }
  };

  const handleViewFarm = (farmID: number) => {
    fetchFarmRecordByFarmID(farmID);
    setIsViewModalOpen(true);
  };
  
  

  const fetchFarmRecordByFarmID = async (farmID: number) => {
    alert("Farm ID: "+farmID);
    
    try {
      const response = await fetch(`http://127.0.0.1:8000/check-farm-record/farm/${farmID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      alert("Record is fetched");
      const data = await response.json();
      setViewingFarm(data);
    } catch (e) {
      console.error("Failed to fetch farm record:", e);
    }
  };
  
  const deleteSpecificFarmRecord = async (farmID: number) =>{
    alert("Farm ID: "+farmID);
    
    try {
      const response = await fetch(`http://127.0.0.1:8000/delete-farm/${farmID}/`,{
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      setFarms(farms.filter(f => f.farmID !== farmID));
      alert("Record is deleted successfully");
    
    } catch (e) {
      console.error("Failed to delete farm record:", e);
    }
  }; 
  
  const filteredFarms = farms.filter((f) =>
    f.farmID.toString().includes(searchTerm) ||
    (f.farm_name && f.farm_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (f.farmer_name && f.farmer_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleImportCsv = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const importedFarms = results.data as Farm[];
          setFarms(importedFarms);
        },
        error: (error) => {
          console.error("Error importing CSV:", error);
        },
      });
    }
  };

  const handleExportCsv = () => {
    const csvData = Papa.unparse(farms);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'farms.csv');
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

  const handleSelectRow = (id: number) => {
    setSelectedRows((prevSelectedRows) =>
      prevSelectedRows.includes(id)
        ? prevSelectedRows.filter((rowId) => rowId !== id)
        : [...prevSelectedRows, id]
    );
  };

  const handleBulkDelete = () => {
    if (window.confirm('Are you sure you want to delete selected farms?')) {
      selectedRows.forEach((id) => deleteFarm(id));
      setSelectedRows([]);
    }
  };

  const totalItems = filteredFarms.length;
  const indexOfLastItem = currentPage * rowsPerPage;
  const indexOfFirstItem = indexOfLastItem - rowsPerPage;
  const currentItems = filteredFarms.slice(indexOfFirstItem, indexOfLastItem);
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
          <FarmList
            Farm={currentItems}
            deleteFarm={(farmID) => deleteFarm(farmID)}
            viewFarm={handleViewFarm}
            selectedRows={selectedRows.map(String)}
            handleSelectRow={(id) => handleSelectRow(Number(id))}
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

        {isViewModalOpen && viewingFarm && (
          <ViewFarm
          farm={viewingFarm}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

export default FarmRecord;
