'use client';

import React, { useState, useEffect, FormEvent } from 'react';
import { CowWithMilk } from '../../types/types';

interface AddCowWithMilkModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addCowWithMilk: (cow: CowWithMilk) => void;
  editCowWithMilk: (cow: CowWithMilk) => void;
  editingCowWithMilk: CowWithMilk | null;
  setEditingCowWithMilk: React.Dispatch<React.SetStateAction<CowWithMilk | null>>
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
    milk_amount: 0,
    milk_amount_unit: '',
    image: '',
    cow_image_url:"",
    date_of_collection: new Date().toISOString().split('T')[0],
  };

  const [cowWithMilk, setCowWithMilk] = useState<CowWithMilk>(initialCowWithMilkState);
  const [cowOptions, setCowOptions] = useState<{ id: number; breed: string }[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (isModalOpen && !editingCowWithMilk) {
      setCowWithMilk(initialCowWithMilkState);
    } else if (editingCowWithMilk) {
      setCowWithMilk(editingCowWithMilk);
    }
    return ()=>{
      setCowWithMilk(initialCowWithMilkState);
    }
  }, [isModalOpen, editingCowWithMilk]);

  useEffect(() => {
    if(typeof window !== "undefined"){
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

    if (!cowWithMilk.milk_amount) {
      newErrors.milk_amount = "Milk Amount is required";
      isValid = false;
    }
    if (cowWithMilk.milk_amount <= 0) {
      newErrors.milk_amount = "Milk Amount must be greater than zero";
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
    alert("Form submission initiated");
  
    if (validateForm()) {
      const formData = new FormData();
  
      if (!editingCowWithMilk) {
        formData.append("cow", cowWithMilk.cowID.toString());
      }
      
      formData.append("milk_amount", cowWithMilk.milk_amount.toString());
      formData.append("milk_amount_unit", cowWithMilk.milk_amount_unit);
  
      // Format the date of collection
      const formattedDate = formatDate(cowWithMilk.date_of_collection);
      formData.append("date_of_collection", formattedDate);
  
      alert("Form validated");
      if(typeof window !== "undefined"){
        try {
          const farmId = localStorage.getItem("farm_id");
    
          if (farmId) {
            if (editingCowWithMilk) {
              alert(`Farm ID for editing cow milk record: ${farmId}, CowID for editing milk record: ${cowWithMilk.cowID}, MilkID for editing milk record: ${cowWithMilk.milkID}`);
            } else {
              alert(`Farm ID for adding cow milk record: ${farmId}, CowID for adding milk record: ${cowWithMilk.cowID}`);
            }
          } else {
            console.error("Farm ID not found in localStorage");
            return;
          }
    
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
              alert("Cow with milk data is updated");
            } else {
              addCowWithMilk(data);
              alert("Cow with milk data is added");
            }
            setIsModalOpen(false);
          } else {
            const errorMessage = await response.text();
            console.error("Submit error:", response.statusText, errorMessage);
          }
        } catch (error) {
          console.error("Error submitting form:", error);
        }
      }
    } else {
      console.log("Validation failed", errors);
    }
  };
  

  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
        <h2 className="text-2xl font-bold mb-4">{editingCowWithMilk ? 'Edit Cow with Milk Entry' : 'Add Cow Milk Record'}</h2>

        <form onSubmit={addOrUpdateCowWithMilkRecord} className="space-y-4" encType="multipart/form-data">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="cowID">Cow ID</label>
              <select
                id="cowID"
                name="cowID"
                value={cowWithMilk.cowID || ''} // Ensure the value is correctly bound
                onChange={(event) => {
                  const selectedCowID = Number(event.target.value); // Convert to number
                  console.log("Selected Cow ID:", selectedCowID); // Debugging log
                  setCowWithMilk((prev) => ({ ...prev, cowID: selectedCowID }));
                }}
                className="w-full p-2 border rounded"
                required
              >
                <option value="" disabled>Select Cow</option>
                {cowOptions.map(cow => (
                  <option key={cow.id} value={cow.id}>{cow.breed} (ID: {cow.id})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="milk_amount">Milk Amount (Produced)</label>
              <input
                type="number"
                id="milk_amount"
                name='milk_amount'
                value={cowWithMilk.milk_amount !== null ? cowWithMilk.milk_amount.toString() : ''}
                onChange={(event) => setCowWithMilk({ ...cowWithMilk, milk_amount: Number(event.target.value) })}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="milk_amount_unit">Milk Amount Unit</label>
              <select
                id="milk_amount_unit"
                name="milk_amount_unit"
                value={cowWithMilk.milk_amount_unit}
                onChange={(event) => {
                  const newUnit = event.target.value;
                  console.log("Selected Milk Amount Unit:", newUnit); // Debugging log
                  setCowWithMilk((prev) => ({ ...prev, milk_amount_unit: newUnit }));
                }}
                className="w-full p-2 border rounded"
                required
              >
                <option value="" disabled>Select Unit</option>
                <option value="liters">Liters (L)</option>
                <option value="gallons">Gallons (Gal)</option>
                <option value="cups">Cups (Cup)</option>
                <option value="ounces">Ounces (Oz)</option>
                <option value="kilograms">Kilograms (kg)</option>
              </select>
            </div>
            <div className="">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="date_of_collection">Date of Collection</label>
              <input
                type="date"
                id="date_of_collection"
                name='date_of_collection'
                value={cowWithMilk.date_of_collection}
                readOnly
                onChange={(event) => setCowWithMilk({ ...cowWithMilk, date_of_collection: event.target.value })}
                className="w-full p-2 border rounded"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              {editingCowWithMilk ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCowWithMilkModal;
