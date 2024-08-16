"use client";
import React, { useState, useEffect } from 'react';
import Sidebar from '../Sidebar'; // Update the sidebar import if necessary
import Header from '../Header';
import DynamicGrid from '../DynamicTable';
import { CowWithMilk } from '../../types/types';
import ViewCowWithMilk from './ViewCowWithMilk';
import AddCowWithMilkModal from './AddCowWithMilkModal';
import { FaEye, FaTrash, FaEdit, FaPlus } from 'react-icons/fa';
import noImage from '../../assets/no-cow-image.png';
import { TbWashDryP } from 'react-icons/tb';

const CowMilkRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [cowsWithMilk, setCowsWithMilk] = useState<CowWithMilk[]>([]);
  const [viewingCowWithMilk, setViewingCowWithMilk] = useState<CowWithMilk | null>(null);
  const [editingCowWithMilk, setEditingCowWithMilk] = useState<CowWithMilk | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch cow milk records when component mounts
  useEffect(() => {
    fetchFarmMilkRecords();
  }, []);

  // Function to fetch cow milk records
  const fetchFarmMilkRecords = async () => {
    
   if(typeof window !== "undefined"){
    alert("FarmID for fetching cow milk record is:" +localStorage.getItem('farm_id'));
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-milk-records/${localStorage.getItem('farm_id')}/`);
      if (!response.ok) {
        alert("response is not ok: "+response.status);

        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      alert("response is received");
      setCowsWithMilk(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
   }
  };

  // Function to delete a cow milk record
  const deleteCowWithMilk = async (milkID: number) => {
    if (window.confirm('Are you sure you want to delete this cow milk record?')) {
      if(typeof window !== "undefined"){
        try{
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-cowID-from-milkID/${milkID}/`);
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const data = await response.json();
          localStorage.setItem("Checked-cowID", data.cowID);
        }catch(e){
          console.error("Failed to fetch cow ID from milk ID:", e);
    
      }
        
        try {
          const cowID = localStorage.getItem("Checked-cowID");
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-cow-milk/${localStorage.getItem("farm_id")}/cow/${cowID}/milk/${milkID}/`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
            }
          });
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          alert("record deleted successfully");
          fetchFarmMilkRecords(); // Refresh records after deletion
        } catch (e) {
          console.error("Failed to delete cow milk record:", e);
        }
      }
    }
  };

  // Function to handle viewing a cow milk record
  const handleViewCowWithMilk = async (id: number) => {
    const milkID = id; // Assuming milkID is the same as id
    if(typeof window !== 'undefined'){
      try{
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-cowID-from-milkID/${id}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        localStorage.setItem("Checked-cowID", data.cowID);
      }catch(e){
        console.error("Failed to fetch cow ID from milk ID:", e);
  
    }
    const cowID = localStorage.getItem("Checked-cowID");
    alert("Farm ID for checking cow milk record: "+localStorage.getItem("farm_id")+"\nCow ID:"+cowID+"\nMilkID: "+id);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-cow-milk-record/${localStorage.getItem("farm_id")}/cow/${cowID}/milk/${milkID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setViewingCowWithMilk(data);
      setIsViewModalOpen(true);
    } catch (e) {
      console.error("Failed to fetch cow milk record:", e);
    }
    }
  };

  // Function to handle editing a cow milk record
  const handleEditCowWithMilk = async (milkID: number) => {
    alert("Editing method is called in cowmilkrecord file");
    if(typeof window !== "undefined"){
      try{
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-cowID-from-milkID/${milkID}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        localStorage.setItem("Checked-cowID", data.cowID);
      }catch(e){
        console.error("Failed to fetch cow ID from milk ID:", e);
  
    }
      const cowID = localStorage.getItem("Checked-cowID");
      try {
        
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-cow-milk-record/${localStorage.getItem("farm_id")}/cow/${cowID}/milk/${milkID}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setEditingCowWithMilk(data);
        setIsAddModalOpen(true);
      } catch (e) {
        console.error("Failed to fetch cow milk record:", e);
      }
    }
  };

  // Function to open the add cow milk modal
  const handleAddCowWithMilk = () => {
    setEditingCowWithMilk(null);
    setIsAddModalOpen(true);
  };

  // Function to save cow milk record and refresh records
  const handleSaveCowWithMilk = () => {
    fetchFarmMilkRecords(); // Refresh the cow milk records after saving
  };

  // Function to handle CSV import
  const handleImportCsv = (data: CowWithMilk[]) => {
    setCowsWithMilk(data);
  };

  // Filter cows with milk based on search term
  const filteredCowsWithMilk = cowsWithMilk.filter((cowWithMilk) => {
    const breed = cowWithMilk.breed?.toLowerCase() ?? '';
    const dateOfCollection = cowWithMilk.date_of_collection?.toLowerCase() ?? '';
    
    return breed.includes(searchTerm.toLowerCase()) ||
      dateOfCollection.includes(searchTerm.toLowerCase());
  });

  // Column definitions for DynamicGrid
  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Image',
      field: 'image',
      cellRenderer: (params: any) => {
        const imageUrl = params.data.cow_image_url || noImage.src; // Fallback to noImage if the URL is not available
        return (
          <img src={imageUrl} alt="cowID" style={{ width: '100px', height: 'auto' }} />
        );
      },
    },
    { headerName: 'ID', field: 'milkID' },
    { headerName: 'Breed', field: 'breed' },
    { headerName: 'Milk Produced (Liters)', field: 'milk_amount' },
    { headerName: 'Date Of Collection', field: 'date_of_collection' },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: (params: any) => (
        <>
          <button onClick={() => handleViewCowWithMilk(params.data.milkID)} className="text-blue-500 hover:text-blue-700 mr-2">
            <FaEye />
          </button>
          <button onClick={() => handleEditCowWithMilk(params.data.milkID)} className="text-yellow-500 hover:text-yellow-700 mr-2">
            <FaEdit />
          </button>
          <button onClick={() => deleteCowWithMilk(params.data.milkID)} className="text-red-500 hover:text-red-700">
            <FaTrash />
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <Sidebar />
      <div className="flex flex-col w-full">
        <Header />
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          
          <DynamicGrid
            columnDefs={columnDefs}
            rowData={filteredCowsWithMilk}
            fetchRows={fetchFarmMilkRecords}
            deleteRow={deleteCowWithMilk}
            viewRow={handleViewCowWithMilk}
            onImportCsv={handleImportCsv}
            heading="Cow's Milk Records"
             addButton={
                <button
                  onClick={() =>{
                    setEditingCowWithMilk(null);
                    setIsAddModalOpen(true);
                  }}
                  className="bg-sky-800 hover:bg-sky-600 text-white   text-xm p-1  rounded text-sm cursor-pointer liquid-button"
                >
                  <FaPlus className="inline-block mr-1 p-1 rounded text-lg cursor-pointer" /> Add New Cow
                </button>
              }
          />
          
        </div>

        {isViewModalOpen && viewingCowWithMilk && (
          <ViewCowWithMilk
            CowWithMilk={viewingCowWithMilk}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}

        {isAddModalOpen && (
          <AddCowWithMilkModal
            isModalOpen={isAddModalOpen}
            setIsModalOpen={setIsAddModalOpen}
            addCowWithMilk={handleSaveCowWithMilk}
            editCowWithMilk={handleSaveCowWithMilk}
            editingCowWithMilk={editingCowWithMilk}
            setEditingCowWithMilk={setEditingCowWithMilk}
          />
        )}
      </div>
    </div>
  );
};

export default CowMilkRecord;
