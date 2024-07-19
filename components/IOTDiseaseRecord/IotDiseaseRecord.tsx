"use client";
import React, { useState, useMemo, useCallback } from 'react';
import Sidebar from '../Sidebar';
import DiseaseList from './IotDiseaseList';
import ViewDiseaseDetails from "./ViewIotDiseaseDetails";
import { CowHealth } from '../../types/types';
import Header from '../Header';
import ImportCsvButton from '../ImportCsvButton';
import ExportCsvButton from '../ExportCsvButton';
import Papa from 'papaparse';
import CustomButton from '../CustomButtons';

const DiseaseRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [cowsWithMilk, setCowsWithMilk] = useState<CowHealth[]>([]);
  const [editingCowHealth, setEditingCowHealth] = useState<CowHealth | null>(null);
  const [viewingCowHealth, setViewingCowHealth] = useState<CowHealth | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10); // Default rows per page
  const [selectedRows, setSelectedRows] = useState<string[]>([]); // Track selected rows

  const addCowHealth = useCallback((newCowHealth: CowHealth) => {
    setCowsWithMilk((prevCowsWithMilk) => [...prevCowsWithMilk, newCowHealth]);
    setIsModalOpen(false); // Close modal after adding
  }, []);

  const handleAddCowHealth = useCallback(() => {
    setEditingCowHealth(null);
    setIsModalOpen(true);
  }, []);

  const editCowHealth = useCallback((updatedCowHealth: CowHealth) => {
    setCowsWithMilk((prevCowsWithMilk) => 
      prevCowsWithMilk.map((CowHealth) =>
        CowHealth.id === updatedCowHealth.id ? { ...CowHealth, ...updatedCowHealth } : CowHealth
      )
    );
    setEditingCowHealth(null);
    setIsModalOpen(false); // Close modal after editing
  }, []);

  const deleteCowHealth = useCallback((id: string) => {
    if (window.confirm('Are you sure you want to delete this cow with milk?')) {
      setCowsWithMilk((prevCowsWithMilk) => prevCowsWithMilk.filter((CowHealth) => CowHealth.id !== id));
    }
  }, []);

  const handleEditCowHealth = useCallback((CowHealth: CowHealth) => {
    setEditingCowHealth(CowHealth);
    setIsModalOpen(true);
  }, []);

  const handleViewDiseaseDetails = (u: CowHealth) => {
    setViewingCowHealth(u);
    setIsViewModalOpen(true);
  };

  const filteredCowsWithMilk = useMemo(() => 
    cowsWithMilk.filter((CowHealth) =>
      CowHealth.id.includes(searchTerm) ||
      (CowHealth.breed && CowHealth.breed.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (CowHealth.dateOfCollection && CowHealth.dateOfCollection.includes(searchTerm))
    ),
  [cowsWithMilk, searchTerm]);

  const handleImportCsv = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const importedCowsWithMilk = results.data as CowHealth[];
          setCowsWithMilk(importedCowsWithMilk);
        },
        error: (error) => {
          console.error("Error importing CSV:", error);
        },
      });
    }
  }, []);

  const handleExportCsv = useCallback(() => {
    const csvData = Papa.unparse(cowsWithMilk);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'cows_with_milk.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [cowsWithMilk]);

 

  const prevPage = useCallback(() => {
    setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
  }, []);

  // Function to handle rows per page change
  const handleChangeRowsPerPage = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(Number(event.target.value));
    setCurrentPage(1); // Reset to first page when changing rows per page
  }, []);

  // Handle row selection
  const handleSelectRow = useCallback((id: string) => {
    setSelectedRows((prevSelectedRows) =>
      prevSelectedRows.includes(id)
        ? prevSelectedRows.filter((rowId) => rowId !== id)
        : [...prevSelectedRows, id]
    );
  }, []);

  // Handle bulk deletion
  const handleBulkDelete = useCallback(() => {
    if (window.confirm('Are you sure you want to delete selected cows with milk?')) {
      selectedRows.forEach((id) => deleteCowHealth(id));
      setSelectedRows([]); // Clear selection after deletion
    }
  }, [selectedRows, deleteCowHealth]);

  const totalItems = filteredCowsWithMilk.length;
  const indexOfLastItem = currentPage * rowsPerPage;
  const indexOfFirstItem = indexOfLastItem - rowsPerPage;
  const currentItems = useMemo(() => filteredCowsWithMilk.slice(indexOfFirstItem, indexOfLastItem), [filteredCowsWithMilk, indexOfFirstItem, indexOfLastItem]);
  const totalPages = Math.ceil(totalItems / rowsPerPage);

   // Function to handle page navigation
   const nextPage = useCallback(() => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  }, [currentPage, totalPages]);


  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <Sidebar />
      <div className="flex flex-col w-full">
        <Header />

        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <ExportCsvButton handleExport={handleExportCsv} />
            <ImportCsvButton handleImport={handleImportCsv} />
          </div>
          
          <CustomButton
            title="Add Cow Milk Entry"
            containerStyles="bg-blue-500 shadow-lg text-white hover:bg-blue-600 transition-colors duration-300 ease-in-out p-2 rounded"
            handleClick={handleAddCowHealth}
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
          <div className="">
            <DiseaseList 
              CowHealth={currentItems} 
              editCowHealth={handleEditCowHealth} 
              deleteCowHealth={deleteCowHealth}
              viewCowHealth={handleViewDiseaseDetails} 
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
        </div>
         {isViewModalOpen && viewingCowHealth && (
          <ViewDiseaseDetails
            CowHealth={viewingCowHealth}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

export default DiseaseRecord;
