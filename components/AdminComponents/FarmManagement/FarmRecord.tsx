"use client";
import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../AdminSidebar';
import Header from '../../Header';
import DynamicGrid from '../../DynamicTable';
import { Farm } from '../../../types/types';
import ViewFarm from './ViewFarm';
import { FaEye, FaTrash } from 'react-icons/fa';
import noImage from '../../../assets/no-farm.png';
import { ToastContainer } from 'react-toastify';


const FarmRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [viewingFarm, setViewingFarm] = useState<Farm | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchFarmRecords();
  }, []);

  const fetchFarmRecords = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-records/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setFarms(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  };

  const deleteFarm = (farmID: number) => {
    if (window.confirm('Are you sure you want to delete this farm?')) {
      deleteSpecificFarmRecord(farmID);
    }
  };

  const handleViewFarm = (farmID: number) => {
    fetchFarmRecordByFarmID(farmID);
    setIsViewModalOpen(true);
  };

  const fetchFarmRecordByFarmID = async (farmID: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-record/farm/${farmID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setViewingFarm(data);
    } catch (e) {
      console.error("Failed to fetch farm record:", e);
    }
  };

  const deleteSpecificFarmRecord = async (farmID: number) => {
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
      setTimeout(() => {
        fetchFarmRecords();
      }, 2000); // Delay of 2 seconds
    } catch (e) {
      console.error("Failed to fetch farm record:", e);
    }
  };



  const filteredFarms = farms.filter((farm) =>
    farm.farm_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    farm.farmer_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Farm Image',
      field: 'farm_image',
      cellRenderer: (params: any) => (
        <img
          src={params.data.farm_image_url != null ? params.data.farm_image_url : noImage.src}
          alt="Farm Image"
          style={{
            width: '40px',
            height: '40px',
            objectFit: 'cover',
            borderRadius: '50%' // This makes the image circular
          }}
        />
      ),
    },
    { headerName: 'ID', field: 'farmID' },
    { headerName: 'Farm Name', field: 'farm_name' },
    { headerName: 'Farmer Name', field: 'farmer_name' },
    { headerName: 'Total Cows', field: 'total_cows' },
    { headerName: 'Milk Production (Litres)', field: 'total_milk_production' },

    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: (params: any) => (
        <>
          <button onClick={() => handleViewFarm(params.data.farmID)} className="text-blue-500 hover:text-blue-700 mr-2">
            <FaEye />
          </button>
          <button onClick={() => deleteFarm(params.data.farmID)} className="text-red-500 hover:text-red-700">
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
        <Header pageName='Records' />
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <DynamicGrid
            columnDefs={columnDefs}
            rowData={filteredFarms}
            fetchRows={fetchFarmRecords}
            deleteRow={deleteFarm}
            viewRow={handleViewFarm}
            heading="Farm Records"
          />
        </div>

        {isViewModalOpen && viewingFarm && (
          <ViewFarm
            farm={viewingFarm}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
      <ToastContainer position="top-center" autoClose={2000}/>
    </div>
  );
};

export default FarmRecord;