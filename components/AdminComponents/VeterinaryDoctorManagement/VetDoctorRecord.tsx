'use client';

import React, { useEffect, useState } from 'react';
import AdminSidebar from '../../AdminSidebar';
import Header from '../../Header';
import DynamicGrid from '../../DynamicTable';
import { VetDoctor } from '../../../types/types';
import ViewVetDoctor from './ViewVetDoctor';
import AddVetDoctorModal from '../VeterinaryDoctorManagement/AddVetDoctor';
import { FaEye, FaTrash, FaEdit, FaPlus } from 'react-icons/fa';
import noImage from '../../../assets/no-image.png';

const VetDoctorRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [vetDoctors, setVetDoctors] = useState<VetDoctor[]>([]);
  const [viewingVetDoctor, setViewingVetDoctor] = useState<VetDoctor | null>(null);
  const [editingVetDoctor, setEditingVetDoctor] = useState<VetDoctor | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchVetDoctorRecords();
  }, []);

  const fetchVetDoctorRecords = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-doctors-records/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setVetDoctors(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  };

  const deleteVetDoctor = async (veterinarianID: number) => {
    if (window.confirm('Are you sure you want to delete this VetDoctor?')) {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-doctor/doctor/${veterinarianID}/`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        fetchVetDoctorRecords();
      } catch (e) {
        console.error("Failed to delete VetDoctor record:", e);
      }
    }
  };

  const handleViewVetDoctor = async (veterinarianID: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-doctor-record/${veterinarianID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setViewingVetDoctor(data);
      setIsViewModalOpen(true);
    } catch (e) {
      console.error("Failed to fetch VetDoctor record:", e);
    }
  };

  const handleEditVetDoctor = async (veterinarianID: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-doctor-record/${veterinarianID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setEditingVetDoctor(data);
      setIsAddModalOpen(true);
    } catch (e) {
      console.error("Failed to fetch VetDoctor record:", e);
    }
  };

  const handleAddVetDoctor = () => {
    setEditingVetDoctor(null);
    setIsAddModalOpen(true);
  };

  const handleSaveVetDoctor = (vetDoctor: VetDoctor) => {
    fetchVetDoctorRecords();
  };

  const handleImportCsv = (data: any[]) => {
    setVetDoctors(data);
  };

  const filteredVetDoctors = vetDoctors.filter((vetDoctor) =>
    (`${vetDoctor.first_name} ${vetDoctor.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Image',
      field: 'User_image',
      cellRenderer: (params: any) => {

        return (
          <img src={params.data.veterinary_image_url != "" ?  params.data.veterinary_image_url : noImage.src} alt={params.data.first_name} style={{ width: '100px', height: 'auto' }} />
        );
      },
    },
    { headerName: 'ID', field: 'veterinarianID' },
    { headerName: 'First Name', field: 'first_name' },
    { headerName: 'Last Name', field: 'last_name' },
    { headerName: 'Contact Number', field: 'contact_number' },
    { headerName: 'Address', field: 'veterinarian_address' },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: (params: any) => (
        <>
          <button onClick={() => handleViewVetDoctor(params.data.veterinarianID)} className="text-blue-500 hover:text-blue-700 mr-2">
            <FaEye />
          </button>
          <button onClick={() => handleEditVetDoctor(params.data.veterinarianID)} className="text-yellow-500 hover:text-yellow-700 mr-2">
            <FaEdit />
          </button>
          <button onClick={() => deleteVetDoctor(params.data.veterinarianID)} className="text-red-500 hover:text-red-700">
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
            rowData={filteredVetDoctors}
            fetchRows={fetchVetDoctorRecords}
            deleteRow={deleteVetDoctor}
            viewRow={handleViewVetDoctor}
            onImportCsv={handleImportCsv}
            heading="Veterinary Doctor Records"
            addButton={
              <button
                onClick={() => {
                  setIsAddModalOpen(true)
                  setEditingVetDoctor(null);

                }}
                className="bg-sky-800 hover:bg-sky-600 text-white   text-xm p-1  rounded text-sm cursor-pointer liquid-button"
              >
                <FaPlus className="inline-block mr-1 p-1 rounded text-lg cursor-pointer" /> Add New VetDoctor
              </button>
            }
        
          />
        </div>

        {isViewModalOpen && viewingVetDoctor && (
          <ViewVetDoctor
            VetDoctor={viewingVetDoctor}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}

        {isAddModalOpen && (
          <AddVetDoctorModal
            isModalOpen={isAddModalOpen}
            setIsModalOpen={setIsAddModalOpen}
            addVetDoctor={handleSaveVetDoctor}
            editVetDoctor={handleSaveVetDoctor}
            editingVetDoctor={editingVetDoctor}
            setEditingVetDoctor={setEditingVetDoctor}
          />
        )}
      </div>
    </div>
  );
};

export default VetDoctorRecord;
