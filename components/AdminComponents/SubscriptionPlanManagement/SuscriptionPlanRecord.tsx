"use client";
import React, { useState } from 'react';
import AdminSidebar from '../../AdminSidebar';
import AddSubscriptionPlan from "../SubscriptionPlanManagement/AddSubscriptionPlan";
import SubscriptionPlanList from '../SubscriptionPlanManagement/SubscriptionPlanList';
import { SubscriptionPlan } from '../../../types/types';
import Header from '../../Header';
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

  const handleViewSubscriptionPlan = (m: SubscriptionPlan) => {
    setViewingSubscriptionPlan(m);
    setIsViewModalOpen(true);
  };

  const filteredSubscriptionPlans = SubscriptionPlans.filter((m) =>
    m.id.includes(searchTerm) ||
    (m.planName && m.planName.toLowerCase().includes(searchTerm.toLowerCase()))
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

  const openAddSubscriptionPlanModal = () => setIsModalOpen(true);

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <AdminSidebar />
      <div className="flex flex-col w-full">
        <Header />
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <SubscriptionPlanList 
            SubscriptionPlan={currentItems} 
            editSubscriptionPlan={editSubscriptionPlan} 
            deleteSubscriptionPlan={deleteSubscriptionPlan}
            viewSubscriptionPlan={handleViewSubscriptionPlan}
            selectedRows={selectedRows}
            handleSelectRow={handleSelectRow}
            searchTerm={searchTerm}
            handleSearchChange={(e) => setSearchTerm(e.target.value)}
            rowsPerPage={rowsPerPage}
            handleChangeRowsPerPage={handleChangeRowsPerPage}
            handleImportCsv={handleImportCsv}
            handleExportCsv={handleExportCsv}
            totalItems={totalItems}
            indexOfFirstItem={indexOfFirstItem}
            indexOfLastItem={indexOfLastItem}
            currentPage={currentPage}
            totalPages={totalPages}
            nextPage={nextPage}
            prevPage={prevPage}
            handleBulkDelete={handleBulkDelete}
            openAddSubscriptionPlanModal={openAddSubscriptionPlanModal} // Passed to SubscriptionPlanList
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
};

export default SubscriptionPlanRecord;
