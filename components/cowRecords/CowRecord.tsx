"use client";
import React, { useEffect, useState } from 'react';
import Sidebar from '../Sidebar';
import AddCowModal from "../cowRecords/AddCowModal";
import { Cow } from '../../types/types';
import DynamicGrid from '../DynamicTable';
import Header from '../Header';
import Papa from 'papaparse';
import CustomButton from '../CustomButtons';
import ViewCow from '../cowRecords/ViewCowDetails'; 
import { FaEye, FaTrash, FaEdit, FaPlus } from 'react-icons/fa';
import noImage from '../../assets/no-cow-image.png';
const CowRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [cows, setCows] = useState<Cow[]>([]);
  const [editingCow, setEditingCow] = useState<Cow | null>(null);
  const [viewingCow, setViewingCow] = useState<Cow | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch cow records when component mounts
  useEffect(() => {
    if(typeof window !== 'undefined'){
      // fetchFarmIDThroughFarmerID(Number(localStorage.getItem("farmer_id")))
    fetchCowRecords();
    }
  }, []);


  // const fetchFarmIDThroughFarmerID = async (farmerID: number) => {
  //   alert("Farmer ID: "+farmerID);
  //  if(typeof window !== "undefined"){
  //   try {
  //     const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farmID-by-farmerID/${farmerID}/`);
  //     if (!response.ok) {
  //       throw new Error(`HTTP error! status: ${response.status}`);
  //     }
  //     const data: { farmID: number } = await response.json(); // Corrected type
  //     alert("Fetched Farm ID for record: " + data.farmID);
  //     localStorage.setItem('farm_id', data.farmID.toString());
  //   } catch (error) {
  //     console.error("Failed to fetch:", error);
  //   }
  //  }
  // };

  // Function to fetch cow records
  const fetchCowRecords = async () => {
    if (typeof window !== 'undefined') {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-cows-record/${Number(localStorage.getItem("farm_id"))}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
  
        // Update cow data to include full URLs if necessary
        // const updatedData = data.map(cow => ({
        //   ...cow,
        //   // Prepend your Django base URL if needed
        //   cow_image_url: cow.cow_image_url || (cow.image ? cow.cow_image_url : null)
        // }));
        
        setCows(data);
      } catch (error) {
        console.error("Failed to fetch:", error);
      }
    }
  };
  

  // Function to delete a cow record
  const deleteCow = async (cowID: number) => {
    if (typeof window !== "undefined"){
      if (window.confirm('Are you sure you want to delete this cow?')) {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/${Number(localStorage.getItem("farm_id"))}/cow/${cowID}/`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
            }
          });
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          alert("cow record deleted successfully"); 
          setCows(cows.filter(u => u.cowID !== cowID));
        } catch (e) {
          console.error("Failed to delete cow record:", e);
        }
      }
    }
  };

  // Function to handle viewing a cow record
  const handleViewCow = async (cowID: number) => {
    
  if(typeof window !== 'undefined'){
    try {
      alert("Checking cow record with cow ID: " + cowID+ " and farmID: "+(localStorage.getItem("farm_id")));
      alert("response is sending to api");
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-cow-record/${localStorage.getItem("farm_id")}/cow/${cowID}/`, {
        method: 'GET', // Ensure the method is GET
        headers: {
            'Content-Type': 'application/json' // Ensure the Content-Type is set correctly
        }
    });      
    if (!response.ok) {
        const responsetext = response.text();
        alert("response is not OK: "+response.status);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      alert("Response is received");
      const data = await response.json();
      alert("cow image url is "+data["cow_image_url"]);
      setViewingCow(data);
      setIsViewModalOpen(true);
    } catch (e) {
      console.error("Failed to fetch cow record:", e);
    }
  }
  };

  // Function to handle editing a cow record
  const handleEditCow = async (cowID: number) => {
    alert("Editing methd is called");
   if(typeof window !== "undefined"){
    try {
      alert("sending response");
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-cow-record/${localStorage.getItem("farm_id")}/cow/${cowID}/`);     
      if (!response.ok) {
        alert("response is not ok: "+response.status);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      alert("response is received");
      const data = await response.json();
      alert("response is received");
      setEditingCow(data);
      setIsModalOpen(true);

    } catch (e) {
      console.error("Failed to fetch cow record:", e);
    }
   }
  };


  // Function to save cow and refresh records
  const handleSaveCow = () => {
    setEditingCow(null);
    setIsModalOpen(true);
    fetchCowRecords(); // Refresh the cow records after saving
  };

  const handleImportCsv = (data: Cow[]) => {
    // Parse and format data if necessary
    setCows(data);
  };

  // Function to handle CSV export
  const handleExportCsv = () => {
    const csvData = Papa.unparse(cows);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'cows.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter cows based on search term
  const filteredCows = cows.filter((cow) => {
    const fullName = `${cow.cowID ?? ''}`.toLowerCase();
    const breed = cow.breed?.toLowerCase() ?? '';
    
  
    return fullName.includes(searchTerm.toLowerCase()) ||
      breed.includes(searchTerm.toLowerCase()) 
  
  });

  // Column definitions for DynamicGrid
  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Image',
      field: 'cow_image_url', // Use the correct field for the image URL
      cellRenderer: (params: any) => {
        const imageUrl = params.data.cow_image_url || noImage.src; // Fallback to noImage if the URL is not available
        return (
          <img src={imageUrl} alt={params.data.breed} style={{ width: '100px', height: 'auto' }} />
        );
      },
    },
    { headerName: 'ID', field: 'cowID' },
    { headerName: 'Breed', field: 'breed' },
    { headerName: 'Age', field: 'age' },
    { headerName: 'Weight', field: 'weight' },
    { headerName: 'Date Of Entry', field: 'date_of_entry' },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: (params: any) => (
        <>
          <button onClick={() => handleViewCow(params.data.cowID)} className="text-blue-500 hover:text-blue-700 mr-2">
            <FaEye />
          </button>
          <button onClick={() => handleEditCow(params.data.cowID)} className="text-yellow-500 hover:text-yellow-700 mr-2">
            <FaEdit />
          </button>
          <button onClick={() => deleteCow(params.data.cowID)} className="text-red-500 hover:text-red-700">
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
        
        <div className="bg-gray-100 p-6 pt-0  flex-grow">
          <DynamicGrid
              columnDefs={columnDefs}
              rowData={filteredCows}
              fetchRows={fetchCowRecords}
              deleteRow={deleteCow}
              viewRow={handleViewCow}
              onImportCsv={handleImportCsv}
              heading="Cow Records"
              addButton={
                <button
                  onClick={() =>{
                    setIsModalOpen(true)
                    setEditingCow(null);
                  } }
                  className="bg-sky-800 hover:bg-sky-600 text-white   text-xm p-1  rounded text-sm cursor-pointer liquid-button"
                >
                  <FaPlus className="inline-block mr-1 p-1 rounded text-lg cursor-pointer" /> Add New Cow
                </button>
              }
          />
        </div>

        <AddCowModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          addCow={handleSaveCow}
          editCow={handleSaveCow}
          editingCow={editingCow}
          setEditingCow = {setEditingCow}
        />
        {isViewModalOpen && viewingCow && (
          <ViewCow
            Cow={viewingCow}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
};

export default CowRecord;
