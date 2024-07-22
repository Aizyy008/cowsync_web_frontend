"use client";
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Sidebar from '../Sidebar';
import AddCowModal from '@/components/cowRecords/AddCowModal';
import CowList from '@/components/cowRecords/CowList';
import ViewCowDetails from '@/components/cowRecords/ViewCowDetails'; // Correct the import path if needed
import { Cow } from '../../types/types';
import Header from '../Header';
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

  useEffect(() => {
    fetchFarmIDThroughFarmerID(Number(localStorage.getItem("farmer_id")));
    fetchFarmCowRecords(Number(localStorage.getItem('farm_id')));
  }, []);

  const addCow = useCallback((newCow: Cow) => {
    setCows((prevCows) => [...prevCows, newCow]);
  }, []);

  const handleAddCow = () => {
    setEditingCow(null);
    setIsModalOpen(true);
  };

  const editCow = useCallback((updatedCow: Cow) => {
    setCows((prevCows) =>
      prevCows.map((cow) =>
        cow.cowID === updatedCow.cowID ? { ...cow, ...updatedCow } : cow
      )
    );
    setEditingCow(null);
  }, []);

  const deleteCow = useCallback((cowID: number) => {
    if (confirm('Are you sure you want to delete this cow?')) {
      deleteCowRecord(Number(localStorage.getItem('farm_id')), cowID);
    }
  }, []);

  const handleEditCow = useCallback((cow: Cow) => {
    setEditingCow(cow);
    setIsModalOpen(true);
  }, []);

  const handleViewCow = useCallback(async (cowID: number) => {
    await fetchFarmSpeicifcCowRecord(Number(localStorage.getItem("farm_id")), cowID);
    setIsViewModalOpen(true);
  }, []);

  const fetchFarmIDThroughFarmerID = async (farmerID: number) =>{
    try {
      const response = await fetch(`http://127.0.0.1:8000/check-farmID-by-farmerID/${farmerID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: { farmID: number } = await response.json(); // Corrected type
      alert("Fetched Farm ID: " + data.farmID);
      localStorage.setItem('farm_id', data.farmID.toString()); 
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  }

  const fetchFarmCowRecords = async (farm:number) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/check-farm-cows-record/${farm}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: Cow[] = await response.json(); // Ensure correct typing
      setCows(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  };

  const deleteCowRecord = async (farm:number,cowID: number) => {
    alert("Farm ID:"+farm+" Cow ID: "+cowID+" for cow record");
    {
      try {
        const response = await fetch(`http://127.0.0.1:8000/delete-cow-record/${farm}/cow/${cowID}/`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        fetchFarmCowRecords(farm);
        setCows((prevCows) => prevCows.filter((cow) => Number(cow.cowID) !== cowID));
      } catch (e) {
        console.error("Failed to delete medicine record:", e);
      }
    }
  };
  const fetchFarmSpeicifcCowRecord = async (farm:number, cowID:number) => {
    alert("Farm ID:"+farm+" Cow ID: "+cowID);
    try {
      const response = await fetch(`http://127.0.0.1:8000/check-farm-cow-record/${farm}/cow/${cowID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data:Cow = await response.json(); // Ensure correct typing
      alert(data);
      setViewingCow(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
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
      (cow.breed && cow.breed.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cow.date_of_entry && cow.date_of_entry.includes(searchTerm))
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
      selectedRows.forEach((cowID) => deleteCow(Number(cowID)));
      setSelectedRows([]); // Clear selection after deletion
    }
  }, [selectedRows, deleteCow]);

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <Sidebar />
      <div className="flex flex-col w-full">
        <Header />

        <div className="bg-gray-100 p-6 flex-grow">
          <CowList
            cows={currentItems}
            editCow={handleEditCow}
            handleAddCow ={handleAddCow}
            deleteCow={(cowID:number) => deleteCow(cowID)}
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
            handleExportCsv={handleExportCsv}
            handleImportCsv={handleImportCsv}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />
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
