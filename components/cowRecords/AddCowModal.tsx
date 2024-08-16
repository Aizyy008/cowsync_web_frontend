import React, { useState, useEffect, useMemo, useCallback, FormEvent } from 'react';
import { Cow } from '../../types/types';
import { NumberFilterModel } from 'ag-grid-community';

interface AddCowModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addCow: (cow: Cow) => void;
  editCow: (cow: Cow) => void;
  editingCow: Cow | null;
  setEditingCow: React.Dispatch<React.SetStateAction<Cow | null>>
}

const AddCowModal: React.FC<AddCowModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addCow,
  editCow,
  editingCow,
  setEditingCow
}) => {
  const initialCowState: Cow = useMemo(() => ({
    cowID: 0,
    breed: '',
    age: 0,
    weight: 0,
    date_of_entry: new Date().toISOString().split('T')[0],
    image: null,
    health_status: "Healthy", // Default to Healthy
    cow_image_url:"",
    farm: 0
  }), []);

  const [cow, setCow] = useState<Cow>(initialCowState);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // This useEffect ensures that the form resets properly when switching between add/edit modes
  useEffect(() => {
    if (isModalOpen) {
      if (editingCow) {
        // Edit mode: populate form with existing cow data
        setCow({
          ...editingCow,
          age: editingCow.age || 0,
          weight: editingCow.weight || 0,
        });
      } else {
        // Add mode: reset to initial state
        setCow(initialCowState);
        setImageFile(null); // Clear the image file
        setErrors({}); // Clear any previous errors
      }
      return ()=>{
        setCow(initialCowState);
      }
    }
  }, [editingCow, isModalOpen, initialCowState]);

  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
  }, []);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    if (!cow.breed) {
      newErrors.breed = "Breed is required.";
      isValid = false;
    }
    if (cow.age <= 0) {
      newErrors.age = "Age must be greater than 0.";
      isValid = false;
    }
    if (cow.weight <= 0) {
      newErrors.weight = "Weight must be greater than 0.";
      isValid = false;
    }
    if (!imageFile && !editingCow) {
      newErrors.image = "Cow Image is required.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const addOrUpdateCowRecord = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert("Editing cow is: "+editingCow); 
    if (typeof window !== "undefined") {
      if (validateForm()) {
        const formData = new FormData();

        formData.append("breed", cow.breed);
        const farmId = localStorage.getItem("farm_id");
      
        if (farmId) {
          formData.append("farm", farmId);
          cow.farm = Number(farmId);
        } else {
          console.error("Farmer ID not found in localStorage");
        }

        formData.append("age", cow.age.toString());
        formData.append("weight", cow.weight.toString());
        formData.append("date_of_entry", cow.date_of_entry);
        formData.append("health_status", cow.health_status || "");

        if (imageFile) {
          formData.append("image", imageFile);
        }

        try {
          
          const url = editingCow 
            ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-cow-record/${localStorage.getItem("farm_id")}/cow/${cow.cowID}/` 
            : `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-cow-record/`;
          const method = editingCow ? "PUT" : "POST";

          const response = await fetch(url, {
            method: method,
            body: formData,
          });

          if (response.ok) {
            const data = await response.json();
            if (editingCow) {
              editCow(data);
              alert("Cow data is updated");
            } else {
              addCow(data);
              alert("Cow data is added");
            }
            setIsModalOpen(false);
          } else {
            console.error("Submit error:", response.statusText);
          }
        } catch (error) {
          console.error("Error submitting form:", error);
        }
      } else {
        console.log("Validation failed", errors);
      }
    }
  };

  if (!isModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
        <h2 className="text-2xl font-bold mb-4">{editingCow ? 'Edit Cow Entry' : 'Add Cow Entry'}</h2>
        <form onSubmit={addOrUpdateCowRecord} className="space-y-4" encType="multipart/form-data">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="breed">Breed</label>
              <input
                type="text"
                id="breed"
                name="breed"
                value={cow.breed}
                onChange={(e) => setCow({ ...cow, breed: e.target.value })}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="age">Age</label>
              <input
                type="number"
                id="age"
                name="age"
                value={cow.age > 0 ? cow.age.toString() : ''}
                onChange={(e) => setCow({ ...cow, age: e.target.value !== '' ? Number(e.target.value) : 0 })}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="weight">Weight (kg)</label>
              <input
                type="number"
                id="weight"
                name="weight"
                value={cow.weight > 0 ? cow.weight.toString() : ''}
                onChange={(e) => setCow({ ...cow, weight: e.target.value !== '' ? Number(e.target.value) : 0 })}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="health_status">Health Status</label>
              <select
                id="health_status"
                name="health_status"
                value={cow.health_status}
                onChange={(e) => setCow({ ...cow, health_status: e.target.value })}
                className="w-full p-2 border rounded"
                required
              >
                <option value="Healthy">Healthy</option>
                <option value="Unhealthy">Unhealthy</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="date_of_entry">Date of Entry</label>
              <input
                type="text"
                id="date_of_entry"
                name="date_of_entry"
                value={cow.date_of_entry}
                readOnly
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="imageFile">Upload Image</label>
              <input
                type="file"
                id="imageFile"
                name="image"
                onChange={handleImageUpload}
                className="w-full p-2 border rounded"
                accept="image/*"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-4 mt-4">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false)
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              {editingCow ? 'Update Cow' : 'Add Cow'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCowModal;
