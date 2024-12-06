'use client';

import React, { useState, useEffect, FormEvent } from 'react';
import { CowWithMilk } from '../../types/types';
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';

interface AddCowWithMilkModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addCowWithMilk: (cow: CowWithMilk) => void;
  editCowWithMilk: (cow: CowWithMilk) => void;
  editingCowWithMilk: CowWithMilk | null;
  setEditingCowWithMilk: React.Dispatch<React.SetStateAction<CowWithMilk | null>>;
}

const AddCowWithMilkModal: React.FC<AddCowWithMilkModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addCowWithMilk,
  editCowWithMilk,
  editingCowWithMilk,
  setEditingCowWithMilk
}) => {
  const initialCowWithMilkState: CowWithMilk = {
    cowID: 0,
    milkID: 0,
    breed: '',
    age: 0,
    weight: 0,
    date_of_entry: '',
    milk_amount: null,
    milk_amount_unit: '',
    image: '',
    cow_image_url: "",
    date_of_collection: new Date().toISOString().split('T')[0],
  };

  const [cowWithMilk, setCowWithMilk] = useState<CowWithMilk>(initialCowWithMilkState);
  const [cowOptions, setCowOptions] = useState<{ id: number; breed: string }[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isModalOpen && !editingCowWithMilk) {
      setCowWithMilk(initialCowWithMilkState);
    } else if (editingCowWithMilk) {
      setCowWithMilk(editingCowWithMilk);
    }
  }, [isModalOpen, editingCowWithMilk]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (isModalOpen) {
        fetchFarmCowRecords(Number(localStorage.getItem("farm_id"))); // Replace with the actual farm ID
      }
    }
  }, [isModalOpen]);

  const fetchFarmCowRecords = async (farmId: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-cows-record/${farmId}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setCowOptions(data.map((cow: any) => ({ id: cow.cowID, breed: cow.breed })));
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    if (!cowWithMilk.cowID) {
      newErrors.cowID = "CowID is required";
      isValid = false;
    }
    if (!cowWithMilk.milk_amount) {
      newErrors.milk_amount = "Milk Amount is required";
      isValid = false;
    }
    if (cowWithMilk.milk_amount! <= 0) {
      newErrors.milk_amount = "Milk Amount must be greater than zero";
      isValid = false;
    }
    if (!cowWithMilk.milk_amount_unit) {
      newErrors.milk_amount_unit = "Milk Amount Unit is required";
      isValid = false;
    }
    setErrors(newErrors);
    return isValid;
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);
    const year = parsedDate.getFullYear();
    const month = String(parsedDate.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const day = String(parsedDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const addOrUpdateCowWithMilkRecord = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

   
  if (validateForm()) { 
    setLoading(true); 
      const formData = new FormData();

      if (!editingCowWithMilk) {
        formData.append("cow", cowWithMilk.cowID.toString());
      }
      
      formData.append("milk_amount", cowWithMilk.milk_amount!.toString());
      formData.append("milk_amount_unit", cowWithMilk.milk_amount_unit);

      // Format the date of collection
      const formattedDate = formatDate(cowWithMilk.date_of_collection);
      formData.append("date_of_collection", formattedDate);

      try {
        const farmId = localStorage.getItem("farm_id");

        if (farmId) {
          const url = editingCowWithMilk
            ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-cow-milk/${farmId}/cow/${cowWithMilk.cowID}/milk/${cowWithMilk.milkID}/`
            : `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-cow-milk/${farmId}/`;

          const method = editingCowWithMilk ? "PUT" : "POST";
          const response = await fetch(url, {
            method: method,
            body: formData,
          });
          const responseText = await response.text(); // Get response text for debugging

          if (response.ok) {
            const data = JSON.parse(responseText);
            if (editingCowWithMilk) {
              editCowWithMilk(data);
              toast.dismiss();
              toast.success("Cow Milk Data is updated");
            } else {
              addCowWithMilk(data);
              toast.dismiss();
              toast.success("Cow Milk Data is added");
            }
            setTimeout(() => {
              setIsModalOpen(false);             
setLoading(false);
            }, 3000); // Delay of 3 seconds
          } else {
            const errorMessage = await response.text();
            toast.dismiss();
            toast.error(`Submit error: ${response.statusText}, ${errorMessage}`);
          }
        } else {
          toast.dismiss();
          toast.error("Please again submit the form");
          setLoading(false);
        }
      } catch (error) {
        console.error("Error submitting form:", error);
        toast.dismiss();
        toast.error("Sever Error: Failed in submitting form");
        setLoading(false);
      }
    }
  };

  const handleFieldChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;

        // Restrict milk_amount to only 3 digits
        if (name === 'milk_amount') {
          const numericValue = parseInt(value, 10);
          if (numericValue > 999) return; // Ignore value if it exceeds 3 digits
        }

        
    setCowWithMilk(prev => ({ ...prev, [name]: value }));
    setErrors(prevErrors => ({ ...prevErrors, [name]: '' })); // Remove error for the field
  };

  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
      <span
        className="absolute top-2 right-2 cursor-pointer text-gray-600 text-2xl"
        onClick={() => {
          setIsModalOpen(false)
          setErrors({});
        }}
      >
        &times;
      </span>
        <h2 className="text-2xl font-bold text-center mb-4">{editingCowWithMilk ? 'Edit Cow with Milk Entry' : 'Add Cow Milk Record'}</h2>

        <form onSubmit={addOrUpdateCowWithMilkRecord} className="space-y-4" encType="multipart/form-data">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="cowID">Cow ID</label>
              <select
                id="cowID"
                name="cowID"
                value={cowWithMilk.cowID || ''}
                onChange={handleFieldChange}
                className="w-full p-2 border rounded"
              >
                <option value="" disabled>Select Cow</option>
                {cowOptions.map(cow => (
                  <option key={cow.id} value={cow.id}>{cow.breed} (ID: {cow.id})</option>
                ))}
              </select>
              {errors.cowID && <p className="text-red-500 text-xs mt-1">{errors.cowID}</p>}
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="milk_amount">Milk Amount (Produced)</label>
              <input
                type="number"
                id="milk_amount"
                name='milk_amount'
                value={cowWithMilk.milk_amount !== null ? cowWithMilk.milk_amount.toString() : ''}
                onChange={handleFieldChange}
                className="w-full p-2 border rounded"
              />
              {errors.milk_amount && <p className="text-red-500 text-xs mt-1">{errors.milk_amount}</p>}
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="milk_amount_unit">Milk Amount Unit</label>
              <select
                id="milk_amount_unit"
                name="milk_amount_unit"
                value={cowWithMilk.milk_amount_unit}
                onChange={handleFieldChange}
                className="w-full p-2 border rounded"
              >
                <option value="" disabled>Select Unit</option>
                <option value="liters">Liters</option>
                <option value="gallons">Gallons</option>
              </select>
              {errors.milk_amount_unit && <p className="text-red-500 text-xs mt-1">{errors.milk_amount_unit}</p>}
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="date_of_collection">Date of Collection</label>
              <input
                type="date"
                id="date_of_collection"
                name='date_of_collection'
                value={cowWithMilk.date_of_collection}
                onChange={handleFieldChange}
                className="w-full p-2 border rounded"
              />
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-500 text-white px-4 py-2 rounded mr-2">Cancel</button>
           
<button
        type="submit"
        className={`px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={loading} 
      >{editingCowWithMilk ? 'Update Record' : 'Add Record'}</button>
          </div>
        </form>
      </div>
      <Toaster position="top-center" /> 
    </div>
  );
};

export default AddCowWithMilkModal;
