"use client";
import React, { useState, useMemo, useCallback } from 'react';
import Sidebar from '../Sidebar';
import AddCowModal from '@/components/cowRecords/AddCowModal';
import CowList from '@/components/cowRecords/CowList';
import ViewCowDetails from "../cowRecords/ViewCowDetails"
import { Cow } from '../../types/types';
import Header from '../Header';
import ImportCsvButton from '../ImportCsvButton';
import ExportCsvButton from '../ExportCsvButton';
import Papa from 'papaparse';
import CustomButton from '../CustomButtons';

const CowRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [cows, setCows] = useState<Cow[]>([]);
  const [editingCow, setEditingCow] = useState<Cow | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingCow, setViewingCow] = useState<Cow | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5); // Default rows per page
  const [selectedRows, setSelectedRows] = useState<string[]>([]); // Track selected rows

  const addCow = useCallback((newCow: Cow) => {
    setCows((prevCows) => [...prevCows, newCow]);
  }, []);

  const editCow = useCallback((updatedCow: Cow) => {
    setCows((prevCows) =>
      prevCows.map((cow) =>
        cow.id === updatedCow.id ? { ...cow, ...updatedCow } : cow
      )
    );
    setEditingCow(null);
  }, []);

  const deleteCow = useCallback((id: string) => {
    if (confirm('Are you sure you want to delete this cow?')) {
      setCows((prevCows) => prevCows.filter((cow) => cow.id !== id));
    }
  }, []);

  const handleEditCow = useCallback((cow: Cow) => {
    setEditingCow(cow);
    setIsModalOpen(true);
  }, []);

  const handleViewCow = (u: Cow) => {
    setViewingCow(u);
    setIsViewModalOpen(true);
  };

  const handleImportCsv = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const importedCows = results.data as Cow[];
          setCows(importedCows);
        },
        error: (error) => {
          console.error("Error importing CSV:", error);
        },
      });
    }
  }, []);

  const handleExportCsv = useCallback(() => {
    const csvData = Papa.unparse(cows);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'cows.csv';
    link.click();
  }, [cows]);

  const filteredCows = useMemo(() => {
    return cows.filter((cow) =>
      cow.id.includes(searchTerm) ||
      (cow.breed && cow.breed.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cow.dateOfEntry && cow.dateOfEntry.includes(searchTerm))
    );
  }, [cows, searchTerm]);

  // Pagination calculations
  const totalItems = filteredCows.length;
  const indexOfLastItem = currentPage * rowsPerPage;
  const indexOfFirstItem = indexOfLastItem - rowsPerPage;
  const currentItems = useMemo(() => filteredCows.slice(indexOfFirstItem, indexOfLastItem), [filteredCows, indexOfFirstItem, indexOfLastItem]);
  const totalPages = Math.ceil(totalItems / rowsPerPage);

  const nextPage = useCallback(() => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  }, [currentPage, totalPages]);

  const prevPage = useCallback(() => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  }, [currentPage]);

  const handleChangeRowsPerPage = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(Number(event.target.value));
    setCurrentPage(1); // Reset to first page when changing rows per page
  }, []);

  const handleSelectRow = useCallback((id: string) => {
    setSelectedRows((prevSelectedRows) =>
      prevSelectedRows.includes(id)
        ? prevSelectedRows.filter((rowId) => rowId !== id)
        : [...prevSelectedRows, id]
    );
  }, []);

  const handleBulkDelete = useCallback(() => {
    if (window.confirm('Are you sure you want to delete selected cows with milk?')) {
      selectedRows.forEach((id) => deleteCow(id));
      setSelectedRows([]); // Clear selection after deletion
    }
  }, [selectedRows, deleteCow]);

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
            title="Add New Cow Entry"
            containerStyles="bg-blue-500 shadow-lg text-white hover:bg-blue-600 transition-colors duration-300 ease-in-out p-2 rounded"
            handleClick={() => setIsModalOpen(true)}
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

        <div className="bg-gray-100 p-6 flex-grow">
          <div className="mt-6">
            <CowList
              cows={currentItems}
              editCow={handleEditCow}
              deleteCow={deleteCow}
              viewCow={handleViewCow}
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

        <AddCowModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          addCow={addCow}
          editCow={editCow}
          editingCow={editingCow}
        />

{isViewModalOpen && viewingCow && (
          <ViewCowDetails
            Cow={viewingCow}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
};

export default CowRecord;
