"use client";
import React, { useEffect, useState } from 'react';
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';
import AdminSidebar from "../../AdminSidebar";
import AddFarm from "../../AdminComponents/FarmManagement/AddFarm";
import { Farm } from '../../../types/types';
import DynamicGrid from '../../DynamicTable';
import Header from '../../Header';
import ViewFarm from '../../AdminComponents/FarmManagement/ViewFarm'; 
import { FaEye, FaTrash, FaEdit, FaPlus } from 'react-icons/fa';
import noImage from '../../../assets/no-farm.png';
import Swal from 'sweetalert2';


const FarmRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [Farms, setFarms] = useState<Farm[]>([]);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [viewingFarm, setViewingFarm] = useState<Farm | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Fetch Farm records when component mounts
  useEffect(() => {
    if (typeof window !== 'undefined') {
      fetchFarmRecords();
    }
  }, []);

  // Function to fetch Farm records
  const fetchFarmRecords = async () => {
    if (typeof window !== 'undefined') {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-records/`);    
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setFarms(data);
      } catch (error) {
        toast.dismiss();
        toast.error("Server error: Failed to fetch Farm records.");
        console.error("Failed to fetch:", error);
      }
    }
  };

  // Function to delete a Farm record
  const deleteSpecificFarmRecord = async (farmID: number) => {
    const result = await Swal.fire({
      title: 'Are you sure to delete farm record?',
      text: 'You won’t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });
  
    if (result.isConfirmed) {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-farm/${farmID}/`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        toast.dismiss();
        toast.success("Farm record deleted successfully.");
        
        // Update farms state directly
        setFarms(prevFarms => prevFarms.filter(u => u.farmID !== farmID));
        window.location.reload();
        fetchFarmRecords();
  
      } catch (e) {
        toast.dismiss();
        toast.error("Failed to delete farm record.");
        console.error("Failed to delete farm record:", e);
      }
    }
  };

  // Function to handle viewing a Farm record
  const handleViewFarm = async (farmID: number) => {
    if (typeof window !== 'undefined') {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-record/farm/${farmID}/`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setViewingFarm(data);
        setIsViewModalOpen(true);
      } catch (e) {
        toast.dismiss();
        toast.error("Server error: Failed to fetch Farm record");
        console.error("Failed to fetch Farm record:", e);
      }
    }
  };

  // Function to handle editing a Farm record
  const handleEditFarm = async (farmID: number) => {
    
    if (typeof window !== "undefined") {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-record/farm/${farmID}/`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        
        setEditingFarm(data);
        setIsModalOpen(true);
      } catch (e) {
        toast.dismiss();
        toast.error("Server error: Failed to fetch Farm record");
        console.error("Failed to fetch Farm record:", e);
      }
    }
  };
  // Function to save Farm and refresh records
  const handleSaveFarm = () => {
    setEditingFarm(null);
    setIsModalOpen(true);
    fetchFarmRecords(); // Refresh the Farm records after saving
  };

 
  // Filter Farms based on search term
  const filteredFarms = Farms.filter((Farm) => {
    const farm_name = `${Farm.farm_name ?? ''}`.toLowerCase();
    const farmer_name = Farm.farmer_name?.toLowerCase() ?? '';
    return farm_name.includes(searchTerm.toLowerCase()) || farmer_name.includes(searchTerm.toLowerCase());
  });

  // Column definitions for DynamicGrid
  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Image',
      field: 'farm_image_url',
      cellRenderer: (params: any) => {
        const imageUrl = params.data.farm_image_url || noImage.src;
        return (
          <img src={imageUrl} alt={params.data.breed} style={{ 
            width: '40px', 
            height: '40px', 
            objectFit: 'cover', 
            borderRadius: '50%'
          }} />
        );
      },
    },
    { headerName: 'ID', field: 'farmID' },
    { headerName: 'Farm name', field: 'farm_name' },
    { headerName: 'Farm location', field: 'farm_location' },
    { headerName: 'Total cows', field: 'total_cows' },
    { headerName: 'Total Milk Production', field: 'total_milk_production' },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: (params: any) => (
        <>
          <button onClick={() => handleViewFarm(params.data.farmID)} className="text-blue-500 hover:text-blue-700 mr-2">
            <FaEye />
          </button>
          <button onClick={() => handleEditFarm(params.data.farmID)} className="text-yellow-500 hover:text-yellow-700 mr-2">
            <FaEdit />
          </button>
          <button onClick={() => deleteSpecificFarmRecord(params.data.farmID)} className="text-red-500 hover:text-red-700">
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
      <Header pageName='Farms Record'/>
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <DynamicGrid
            columnDefs={columnDefs}
            rowData={filteredFarms}
            fetchRows={fetchFarmRecords}
            deleteRow={deleteSpecificFarmRecord}
            viewRow={handleViewFarm}
            entityType="Farm" 
            heading="Farms Record"
             fileName= "FarmsRecord"
            addButton={
              <button
                onClick={() => {
                  setIsModalOpen(true);
                  setEditingFarm(null);
                }}
                className="bg-sky-800 hover:bg-sky-600 text-white text-xm p-1 rounded text-sm cursor-pointer liquid-button"
              >
                <FaPlus className="inline-block mr-1 p-1 rounded text-lg cursor-pointer" /> Add New Farm
              </button>
            }
          />
        </div>
        <AddFarm
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          addFarm={handleSaveFarm}
          editFarm={handleSaveFarm}
          editingFarm={editingFarm}
          setEditingFarm={setEditingFarm}
        />
       {isViewModalOpen && viewingFarm && (
          <ViewFarm
            Farm={viewingFarm}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>

      <Toaster position="top-center"/>
    </div>
  );
};

export default FarmRecord;
