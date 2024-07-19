"use client";
import React, { useState } from 'react';
import AdminSidebar from '../../AdminSidebar';
import AddSubscriptionPlan from "../SubscriptionPlanManagement/AddSubscriptionPlan";
import SubscriptionPlanList from '../SubscriptionPlanManagement/SubscriptionPlanList';
import { SubscriptionPlan } from '../../../types/types';
import Header from '../../Header';
import ImportCsvButton from '../../ImportCsvButton';
import ExportCsvButton from '../../ExportCsvButton';
import Papa from 'papaparse';
import CustomButton from '../../CustomButtons';
import ViewSubscriptionPlan from './ViewSubscriptionPlanDetails'; 

const SubscriptionPlanRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [SubscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [editingSubscriptionPlan, setEditingSubscriptionPlan] = useState<SubscriptionPlan | null>(null);
  const [viewingSubscriptionPlan, setViewingSubscriptionPlan] = useState<SubscriptionPlan | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const addSubscriptionPlan = (newSubscriptionPlan: SubscriptionPlan) => {
    setSubscriptionPlans([...SubscriptionPlans, newSubscriptionPlan]);
    setIsModalOpen(false);
  };

  const handleAddSubscriptionPlan = () => {
    setEditingSubscriptionPlan(null);
    setIsModalOpen(true);
  };

  const editSubscriptionPlan = (updatedSubscriptionPlan: SubscriptionPlan) => {
    const updatedSubscriptionPlanList = SubscriptionPlans.map((m) =>
      m.id === updatedSubscriptionPlan.id ? { ...m, ...updatedSubscriptionPlan } : m
    );
    setSubscriptionPlans(updatedSubscriptionPlanList);
    setEditingSubscriptionPlan(null);
    setIsModalOpen(false);
  };

  const deleteSubscriptionPlan = (id: string) => {
    if (window.confirm('Are you sure you want to delete this SubscriptionPlan?')) {
      setSubscriptionPlans(SubscriptionPlans.filter((m) => m.id !== id));
    }
  };

  const handleEditSubscriptionPlan = (m: SubscriptionPlan) => {
    setEditingSubscriptionPlan(m);
    setIsModalOpen(true);
  };

  const handleViewSubscriptionPlan = (m: SubscriptionPlan) => {
    setViewingSubscriptionPlan(m);
    setIsViewModalOpen(true);
  };

  const filteredSubscriptionPlans = SubscriptionPlans.filter((m) =>
    m.id.includes(searchTerm) ||
    (m.planName && m.planName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (m.id && m.id.includes(searchTerm))
  );

  const handleImportCsv = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const importedSubscriptionPlans = results.data as SubscriptionPlan[];
          setSubscriptionPlans(importedSubscriptionPlans);
        },
        error: (error) => {
          console.error("Error importing CSV:", error);
        },
      });
    }
  };

  const handleExportCsv = () => {
    const csvData = Papa.unparse(SubscriptionPlans);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'SubscriptionPlans.csv');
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
    if (window.confirm('Are you sure you want to delete selected SubscriptionPlans?')) {
      selectedRows.forEach((id) => deleteSubscriptionPlan(id));
      setSelectedRows([]);
    }
  };

  const totalItems = filteredSubscriptionPlans.length;
  const indexOfLastItem = currentPage * rowsPerPage;
  const indexOfFirstItem = indexOfLastItem - rowsPerPage;
  const currentItems = filteredSubscriptionPlans.slice(indexOfFirstItem, indexOfLastItem);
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
            title="Add New SubscriptionPlan"
            containerStyles="bg-blue-500 shadow-lg text-white hover:bg-blue-600 transition-colors duration-300 ease-in-out p-2 rounded"
            handleClick={handleAddSubscriptionPlan}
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
          <SubscriptionPlanList 
            SubscriptionPlan={currentItems} 
            editSubscriptionPlan={handleEditSubscriptionPlan} 
            deleteSubscriptionPlan={deleteSubscriptionPlan}
            viewSubscriptionPlan={handleViewSubscriptionPlan}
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

        <AddSubscriptionPlan
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          addSubscriptionPlan={addSubscriptionPlan}
          editSubscriptionPlan={editSubscriptionPlan}
          editingSubscriptionPlan={editingSubscriptionPlan}
        />
        {isViewModalOpen && viewingSubscriptionPlan && (
          <ViewSubscriptionPlan
            SubscriptionPlan={viewingSubscriptionPlan}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

export default SubscriptionPlanRecord;
