"use client";

import React, { useState, useMemo, useCallback } from 'react';
import Sidebar from '../Sidebar';
import CowHealthList from '../cowHealthRecords/CowHealthList';
import ViewCowHealth from "../cowHealthRecords/ViewCowHealthDetails";
import { CowHealth } from '../../types/types';
import Header from '../Header';
import Papa from 'papaparse';
import page from '../../app/AdminDashboard/page';

const CowHealthRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [cowsWithMilk, setCowsWithMilk] = useState<CowHealth[]>([]);
  const [viewingCowHealth, setViewingCowHealth] = useState<CowHealth | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5); // Default rows per page
  const [selectedRows, setSelectedRows] = useState<string[]>([]); // Track selected rows

  const handleViewCowHealth = (u: CowHealth) => {
    setViewingCowHealth(u);
    setIsViewModalOpen(true);
  };

  const filteredCowsWithMilk = useMemo(() => 
    cowsWithMilk.filter((CowHealth) =>
      (CowHealth.breed && CowHealth.breed.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (CowHealth.date_of_collection && CowHealth.date_of_collection.includes(searchTerm))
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

  const totalItems = filteredCowsWithMilk.length;
  const indexOfLastItem = currentPage * rowsPerPage;
  const indexOfFirstItem = indexOfLastItem - rowsPerPage;
  const currentItems = useMemo(() => filteredCowsWithMilk.slice(indexOfFirstItem, indexOfLastItem), [filteredCowsWithMilk, indexOfFirstItem, indexOfLastItem]);
  const totalPages = Math.ceil(totalItems / rowsPerPage);

  const nextPage = useCallback(() => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  }, [currentPage, totalPages]);

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <Sidebar />
      <div className="flex flex-col w-full">
      <Header pageName='Records'/>

        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <CowHealthList 
            CowHealth={currentItems} 
            viewCowHealth={handleViewCowHealth} 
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
            handleImportCsv={handleImportCsv}
            handleExportCsv={handleExportCsv}
            searchTerm={searchTerm}
            handleSearchChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {isViewModalOpen && viewingCowHealth && (
          <ViewCowHealth
            CowHealth={viewingCowHealth}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

export default CowHealthRecord;
