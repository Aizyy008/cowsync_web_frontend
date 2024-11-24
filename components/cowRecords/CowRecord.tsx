"use client";
import React, { useEffect, useState } from 'react';
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from '../Sidebar';
import AddCowModal from "../cowRecords/AddCowModal";
import { Cow } from '../../types/types';
import DynamicGrid from '../DynamicTable';
import Header from '../Header';
import { useRouter } from 'next/navigation';
import ViewCow from '../cowRecords/ViewCowDetails'; 
import { FaEye, FaTrash, FaEdit, FaPlus } from 'react-icons/fa';
import noImage from '../../assets/no-cow-image.png';
import Swal from 'sweetalert2';


const CowRecord: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [cows, setCows] = useState<Cow[]>([]);
  const [editingCow, setEditingCow] = useState<Cow | null>(null);
  const [viewingCow, setViewingCow] = useState<Cow | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();
  // Fetch cow records when component mounts
  useEffect(() => {
    if (typeof window !== 'undefined') {
      fetchCowRecords();
    }
  }, []);

  // Function to fetch cow records
  const fetchCowRecords = async () => {
    if (typeof window !== 'undefined') {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-cows-record/${Number(localStorage.getItem("farm_id"))}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setCows(data);
      } catch (error) {
        toast.dismiss();
        toast.error("Server error: Failed to fetch cow records.");
        console.error("Failed to fetch:", error);
      }
    }
  };

  // Function to delete a cow record
  const deleteCow = async (cowID: number) => {
    const result = await Swal.fire({
      title: 'Are you sure to delete cow record?',
      text: 'You won’t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });
    if(result.isConfirmed){
      if (typeof window !== "undefined") {

       
          
          try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-cow-record/${Number(localStorage.getItem("farm_id"))}/cow/${cowID}/`, {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
              }
            });
           
            if (!response.ok) {
              
             throw new Error(`HTTP error! status: ${response.status}`);
            }
            toast.dismiss();
            toast.success("Cow record deleted successfully.");
            setTimeout(()=>{
              window.location.reload();            
              setCows(cows.filter(u => u.cowID !== cowID));
            },3000);
          } catch (e) {
            toast.dismiss();
            toast.error("Server error: Failed to delete cow record."+e);
            console.error("Failed to delete cow record:", e);
        
        }
      }
    }
  };

  // Function to handle viewing a cow record
  const handleViewCow = async (cowID: number) => {
    if (typeof window !== 'undefined') {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-cow-record/${localStorage.getItem("farm_id")}/cow/${cowID}/`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setViewingCow(data);
        setIsViewModalOpen(true);
      } catch (e) {
        toast.dismiss();
        toast.error("Server error: Failed to fetch cow record");
        console.error("Failed to fetch cow record:", e);
      }
    }
  };

  // Function to handle editing a cow record
  const handleEditCow = async (cowID: number) => {
    if (typeof window !== "undefined") {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-cow-record/${localStorage.getItem("farm_id")}/cow/${cowID}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setEditingCow(data);
        setIsModalOpen(true);
      } catch (e) {
        toast.dismiss();
        toast.error("Server error: Failed to fetch cow record");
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


  // Filter cows based on search term
  const filteredCows = cows.filter((cow) => {
    const fullName = `${cow.cowID ?? ''}`.toLowerCase();
    const breed = cow.breed?.toLowerCase() ?? '';
    return fullName.includes(searchTerm.toLowerCase()) || breed.includes(searchTerm.toLowerCase());
  });

  // Column definitions for DynamicGrid
  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Image',
      field: 'cow_image_url',
      cellRenderer: (params: any) => {
        const imageUrl = params.data.cow_image_url || noImage.src;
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
    { headerName: 'ID', field: 'cowID' },
    { headerName: 'Breed', field: 'breed' },
    { headerName: 'Age', field: 'age' },
    { headerName: 'Weight', field: 'weight' },
    {
    headerName: 'Health Status',
    field: 'health_status',
    cellRenderer: (params: any) => {
      const healthStatus = params.data.health_status; 
      const isHealthy = healthStatus.toLowerCase() === 'healthy';
      
      return (
        <div 
        className={`tracking-tighter mt-1 mx-6 cursor-pointer`} 
        onClick={() => router.push(`/IoTSensorDetails?cowID=${params.data.cowID}`)} // Navigate on click
      >
        <div className={`flex items-center justify-center p-0.5 rounded-full  ${isHealthy ? 'bg-green-100 border border-green-500' : 'bg-red-100 border border-red-500'}`}>
          <span className={`font-semibold text-sm ${isHealthy ? 'bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-green-500' : 'bg-clip-text text-transparent bg-gradient-to-r from-red-400 to-red-600'}`}>
            {healthStatus}
          </span>
        </div>
      </div>
      
      );
    },
  },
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
            <div className="sticky top-0 h-screen">
        <Sidebar />
      </div>
      <div className="flex flex-col w-full">
      <Header pageName='Cows Record'/>
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <DynamicGrid
            columnDefs={columnDefs}
            rowData={filteredCows}
            fetchRows={fetchCowRecords}
            deleteRow={deleteCow}
            viewRow={handleViewCow}
            entityType="Cow" 
            heading="Cows Record"
            fileName= "CowsRecord"
            addButton={
              <button
                onClick={() => {
                  setIsModalOpen(true);
                  setEditingCow(null);
                }}
                className="bg-sky-800 hover:bg-sky-600 text-white text-xm p-2 rounded text-sm cursor-pointer liquid-button"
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
          setEditingCow={setEditingCow}
        />
        {isViewModalOpen && viewingCow && (
          <ViewCow
            Cow={viewingCow}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
      <Toaster position="top-center"/>
    </div>
  );
};

export default CowRecord;
