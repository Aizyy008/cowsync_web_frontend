"use client";
import React, { useState, useEffect } from "react";
import AdminSidebar from "../../AdminSidebar";
import Header from "../../Header";
import DynamicGrid from "../../DynamicTable";
import { Medicine } from "../../../types/types";
import ViewMedicine from "./ViewMedicine";
import AddMedicineModal from "./AddMedicineModal"; 
import { FaEye, FaTrash, FaEdit, FaPlus } from "react-icons/fa";
import noImage from "../../../assets/no-medicine.jpeg";
import { toast, Toaster } from 'react-hot-toast';
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import Swal from "sweetalert2";

const MedicineRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [viewingMedicine, setViewingMedicine] = useState<Medicine | null>(null);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch medicine records when component mounts
  useEffect(() => {
    fetchMedicineRecords();
  }, []);

  // Function to fetch medicine records
  const fetchMedicineRecords = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-medicines-record/`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setMedicines(data);
    } catch (error) {
      toast.dismiss();
      toast.error("Failed to fetch medicine records. Please try again later.");
    }
  };

  // Function to delete a medicine record
  const deleteMedicine = async (medicineID: number) => {
    const result = await Swal.fire({
      title: 'Are you sure to delete medicine record?',
      text: 'You won’t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });
   if(result.isConfirmed){
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-medicine-record/${medicineID}/`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      toast.dismiss();
      toast.success("Medicine record deleted successfully.");

      setTimeout(() => {
        window.location.reload();
        fetchMedicineRecords(); // Refresh records after deletion
      }, 3000); // Delay of 2 seconds
    } catch (e) {
      toast.dismiss();
      toast.error("Failed to delete medicine record. Please try again later.");
    }
   }
  };

  // Function to handle viewing a medicine record
  const handleViewMedicine = async (medicineID: number) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-medicine-record/${medicineID}/`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setViewingMedicine(data);
      setIsViewModalOpen(true);
    } catch (e) {
      toast.dismiss();
      toast.error("Failed to fetch medicine record. Please try again later.");
    }
  };

  // Function to handle editing a medicine record
  const handleEditMedicine = async (medicineID: number) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-medicine-record/${medicineID}/`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setEditingMedicine(data);
      setIsAddModalOpen(true);
    } catch (e) {
      toast.dismiss();
      toast.error("Failed to fetch medicine record. Please try again later.");
    }
  };

  // Function to open the add medicine modal
  const handleAddMedicine = () => {
    setEditingMedicine(null);
    setIsAddModalOpen(true);
  };

  // Function to save medicine and refresh records
  const handleSaveMedicine = (medicine: Medicine) => {
    fetchMedicineRecords(); // Refresh the medicine records after saving
  };

  // Filter medicines based on search term
  const filteredMedicines = medicines.filter((medicine) =>
    medicine.medicine_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Column definitions for DynamicGrid
  const columnDefs = [
    {
      headerName: "Select",
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      headerName: "Image",
      field: "medicine_image",
      cellRenderer: (params: any) => (
        <img
          alt="no-img"
          src={
            params.data.medicine_image_url != null
              ? params.data.medicine_image_url
              : noImage.src
          }
          style={{
            width: "40px",
            height: "40px",
            objectFit: "cover",
            borderRadius: "50%", // This makes the image circular
          }}
        />
      ),
    },
    { headerName: "ID", field: "medicine_id" },
    { headerName: "Medicine Name", field: "medicine_name" },
    { headerName: "Composition", field: "medicine_composition" },
    { headerName: "Instructions", field: "in_taking_instructions" },
    {
      headerName: "Actions",
      field: "actions",
      cellRenderer: (params: any) => (
        <>
          <button
            onClick={() => handleViewMedicine(params.data.medicine_id)}
            className="text-blue-500 hover:text-blue-700 mr-2"
          >
            <FaEye />
          </button>
          <button
            onClick={() => handleEditMedicine(params.data.medicine_id)}
            className="text-yellow-500 hover:text-yellow-700 mr-2"
          >
            <FaEdit />
          </button>
          <button
            onClick={() => deleteMedicine(params.data.medicine_id)}
            className="text-red-500 hover:text-red-700"
          >
            <FaTrash />
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <div className="sticky top-0 h-screen">
        <AdminSidebar />
      </div>
      <div className="flex flex-col w-full">
        <Header pageName="Medicines Record" />
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <DynamicGrid
            columnDefs={columnDefs}
            rowData={filteredMedicines}
            fetchRows={fetchMedicineRecords}
            deleteRow={deleteMedicine}
            viewRow={handleViewMedicine}
            entityType="Medicine" 
            heading="Medicines Record"
            fileName="MedicinesRecord"
            addButton={
              <button
                onClick={handleAddMedicine}
                className="bg-sky-800 hover:bg-sky-600 text-white text-xm p-1 rounded text-sm cursor-pointer liquid-button"
              >
                <FaPlus className="inline-block mr-1 p-1 rounded text-lg cursor-pointer" />{" "}
                Add New Medicine
              </button>
            }
          />
        </div>

        {isViewModalOpen && viewingMedicine && (
          <ViewMedicine
            Medicine={viewingMedicine}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}

        {isAddModalOpen && (
          <AddMedicineModal
            isModalOpen={isAddModalOpen}
            setIsModalOpen={setIsAddModalOpen}
            addMedicine={handleSaveMedicine}
            editMedicine={handleSaveMedicine}
            editingMedicine={editingMedicine}
            setEditingMedicine={setEditingMedicine}
          />
        )}
      </div>
      <Toaster position="top-center" />
    </div>
  );
};

export default MedicineRecord;
