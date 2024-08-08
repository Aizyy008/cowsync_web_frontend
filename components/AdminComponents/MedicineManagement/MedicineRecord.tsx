"use client";
import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../AdminSidebar';
import Header from '../../Header';
import DynamicGrid from '../../DynamicTable';
import { Medicine } from '../../../types/types';
import ViewMedicine from './ViewMedicine';
import AddMedicineModal from './AddMedicineModal'; // Import the AddMedicineModal
import { FaEye, FaTrash, FaEdit, FaPlus } from 'react-icons/fa';
import noImage from '../../../assets/no-image.png';


const MedicineRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [viewingMedicine, setViewingMedicine] = useState<Medicine | null>(null);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch medicine records when component mounts
  useEffect(() => {
    fetchMedicineRecords();
  }, []);

  // Function to fetch medicine records
  const fetchMedicineRecords = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-medicines-record/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setMedicines(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  };

  // Function to delete a medicine record
  const deleteMedicine = async (medicineID: number) => {
    if (window.confirm('Are you sure you want to delete this medicine?')) {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-medicine-record/${medicineID}/`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        fetchMedicineRecords(); // Refresh records after deletion
      } catch (e) {
        console.error("Failed to delete medicine record:", e);
      }
    }
  };

  // Function to handle viewing a medicine record
  const handleViewMedicine = async (medicineID: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-medicine-record/${medicineID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setViewingMedicine(data);
      setIsViewModalOpen(true);
    } catch (e) {
      console.error("Failed to fetch medicine record:", e);
    }
  };

  // Function to handle editing a medicine record
  const handleEditMedicine = async (medicineID: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-medicine-record/${medicineID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setEditingMedicine(data);
      setIsAddModalOpen(true);
    } catch (e) {
      console.error("Failed to fetch medicine record:", e);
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

  // Function to handle CSV import
  const handleImportCsv = (data: any[]) => {
    setMedicines(data);
  };

  // Filter medicines based on search term
  const filteredMedicines = medicines.filter((medicine) =>
    medicine.medicine_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Column definitions for DynamicGrid
  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Image',
      field: 'medicine_image',
      cellRenderer: (params: any) => {
        const imageUrl = typeof params.data.medicine_image === 'string'
          ? params.data.medicine_image
          : params.data.medicine_image
          ? params.data.medicine_image
          : '/path/to/default-image.png';

        return (
          <img src={(process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL || "") + params.data.medicine_image || noImage.src} style={{ width: '50px', height: '50px', objectFit: 'cover' }} />
        );
      },
    },
    { headerName: 'ID', field: 'medicine_id' },
    { headerName: 'Medicine Name', field: 'medicine_name' },
    { headerName: 'Composition', field: 'medicine_composition' },
    { headerName: 'Instructions', field: 'in_taking_instructions' },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: (params: any) => (
        <>
          <button onClick={() => handleViewMedicine(params.data.medicine_id)} className="text-blue-500 hover:text-blue-700 mr-2">
            <FaEye />
          </button>
          <button onClick={() => handleEditMedicine(params.data.medicine_id)} className="text-yellow-500 hover:text-yellow-700 mr-2">
            <FaEdit />
          </button>
          <button onClick={() => deleteMedicine(params.data.medicine_id)} className="text-red-500 hover:text-red-700">
            <FaTrash />
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <AdminSidebar />
      <div className="flex flex-col w-full">
        <Header />
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
         
          <DynamicGrid
            columnDefs={columnDefs}
            rowData={filteredMedicines}
            fetchRows={fetchMedicineRecords}
            deleteRow={deleteMedicine}
            viewRow={handleViewMedicine}
            onImportCsv={handleImportCsv}
            heading="Medicine Records"
            addButton={
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-sky-800 hover:bg-sky-600 text-white   text-xm p-1  rounded text-sm cursor-pointer liquid-button"
              >
                <FaPlus className="inline-block mr-1 p-1 rounded text-lg cursor-pointer" /> Add New Medicine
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
          />
        )}
      </div>
    </div>
  );
};

export default MedicineRecord;
