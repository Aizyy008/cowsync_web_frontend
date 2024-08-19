"use client";
import React, { useState, useMemo, useCallback } from 'react';
import Sidebar from '../Sidebar';
import IoTDiseaseList from '../IOTDiseaseRecord/IotDiseaseList';
import ViewDiseaseDetails from './ViewIotDiseaseDetails';
import { CowHealth } from '../../types/types';
import Header from '../Header';
import Papa from 'papaparse';
import CustomButton from '../CustomButtons';
import page from '../../app/AdminDashboard/page';

const IotDiseaseRecord: React.FC = () => {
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
      prevCowsWithMilk.map((cow) =>
        cow.cowID === updatedCowHealth.cowID ? { ...cow, ...updatedCowHealth } : cow
      )
    );
    setEditingCowHealth(null);
    setIsModalOpen(false); // Close modal after editing
  }, []);

  const deleteCowHealth = useCallback((id: string) => {
    if (window.confirm('Are you sure you want to delete this cow with milk?')) {
      setCowsWithMilk((prevCowsWithMilk) => prevCowsWithMilk.filter((cow) => cow.cowID.toString() !== id));
    }
  }, []);

  const handleEditCowHealth = useCallback((cow: CowHealth) => {
    setEditingCowHealth(cow);
    setIsModalOpen(true);
  }, []);

  const handleViewDiseaseDetails = (cow: CowHealth) => {
    setViewingCowHealth(cow);
    setIsViewModalOpen(true);
  };

  const filteredCowsWithMilk = useMemo(() =>
    cowsWithMilk.filter((cow) =>
      (cow.breed && cow.breed.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cow.date_of_entry && cow.date_of_entry.includes(searchTerm))
    ),
    [cowsWithMilk, searchTerm]
  );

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
          <IoTDiseaseList
            cowHealth={currentItems}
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
            handleExportCsv={handleExportCsv}
            handleImportCsv={handleImportCsv}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            handleAddCowHealth={handleAddCowHealth}
          />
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

export default IotDiseaseRecord;
