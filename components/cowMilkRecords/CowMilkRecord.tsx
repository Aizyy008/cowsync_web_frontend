import React, { useState, useMemo, useCallback } from 'react';
import Sidebar from '../Sidebar';
import AddCowWithMilkModal from "../cowMilkRecords/AddCowWithMilkModal";
import CowMilkList from '../cowMilkRecords/CowMilkList';
import ViewCowWithMilk from "../cowMilkRecords/ViewCowWithMilk";
import { CowWithMilk } from '../../types/types';
import Header from '../Header';
import Papa from 'papaparse';
import CustomButton from '../CustomButtons';

const CowMilkRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [cowsWithMilk, setCowsWithMilk] = useState<CowWithMilk[]>([]);
  const [editingCowWithMilk, setEditingCowWithMilk] = useState<CowWithMilk | null>(null);
  const [viewingCowWithMilk, setViewingCowWithMilk] = useState<CowWithMilk | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10); // Default rows per page
  const [selectedRows, setSelectedRows] = useState<string[]>([]); // Track selected rows

  const addCowWithMilk = useCallback((newCowWithMilk: CowWithMilk) => {
    setCowsWithMilk((prevCowsWithMilk) => [...prevCowsWithMilk, newCowWithMilk]);
    setIsModalOpen(false); // Close modal after adding
  }, []);

  const handleAddCowWithMilk = useCallback(() => {
    setEditingCowWithMilk(null);
    setIsModalOpen(true);
  }, []);

  const editCowWithMilk = useCallback((updatedCowWithMilk: CowWithMilk) => {
    setCowsWithMilk((prevCowsWithMilk) => 
      prevCowsWithMilk.map((cowWithMilk) =>
        cowWithMilk.id === updatedCowWithMilk.id ? { ...cowWithMilk, ...updatedCowWithMilk } : cowWithMilk
      )
    );
    setEditingCowWithMilk(null);
    setIsModalOpen(false); // Close modal after editing
  }, []);

  const deleteCowWithMilk = useCallback((id: string) => {
    if (window.confirm('Are you sure you want to delete this cow with milk?')) {
      setCowsWithMilk((prevCowsWithMilk) => prevCowsWithMilk.filter((cowWithMilk) => cowWithMilk.id !== id));
    }
  }, []);

  const handleEditCowWithMilk = useCallback((cowWithMilk: CowWithMilk) => {
    setEditingCowWithMilk(cowWithMilk);
    setIsModalOpen(true);
  }, []);

  const handleViewCowWithMilk = (u: CowWithMilk) => {
    setViewingCowWithMilk(u);
    setIsViewModalOpen(true);
  };

  const filteredCowsWithMilk = useMemo(() => 
    cowsWithMilk.filter((cowWithMilk) =>
      cowWithMilk.id.includes(searchTerm) ||
      (cowWithMilk.breed && cowWithMilk.breed.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cowWithMilk.dateOfCollection && cowWithMilk.dateOfCollection.includes(searchTerm))
    ),
  [cowsWithMilk, searchTerm]);

  const handleImportCsv = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const importedCowsWithMilk = results.data as CowWithMilk[];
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
      selectedRows.forEach((id) => deleteCowWithMilk(id));
      setSelectedRows([]); // Clear selection after deletion
    }
  }, [selectedRows, deleteCowWithMilk]);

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
        <Header />

        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <div className="">
            <CowMilkList 
              cowWithMilk={currentItems} 
              editCowWithMilk={handleEditCowWithMilk} 
              deleteCowWithMilk={deleteCowWithMilk}
              viewCowWithMilk={handleViewCowWithMilk} 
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
              searchTerm={searchTerm}
              handleSearchChange={(e) => setSearchTerm(e.target.value)}
              handleImportCsv={handleImportCsv}
              handleExportCsv={handleExportCsv}
              handleAddCowWithMilk={handleAddCowWithMilk}
            />
          </div>
        </div>

        <AddCowWithMilkModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          addCowWithMilk={addCowWithMilk}
          editCowWithMilk={editCowWithMilk}
          editingCowWithMilk={editingCowWithMilk}
        />
        {isViewModalOpen && viewingCowWithMilk && (
          <ViewCowWithMilk
            CowWithMilk={viewingCowWithMilk}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

export default CowMilkRecord;
