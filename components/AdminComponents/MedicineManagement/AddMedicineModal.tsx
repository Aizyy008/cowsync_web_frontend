'use client';

import React, { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { Medicine } from "../../../types/types";
import noMedicineImage from "../../../assets/no-medicine.jpeg";
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css'; // Import the CSS for react-toastify
import Image from "next/image";

interface AddMedicineModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addMedicine: (medicine: Medicine) => void;
  editMedicine: (medicine: Medicine) => void;
  editingMedicine: Medicine | null;
  setEditingMedicine: React.Dispatch<React.SetStateAction<Medicine | null>>;
}

const AddMedicineModal: React.FC<AddMedicineModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addMedicine,
  editMedicine,
  editingMedicine,
  setEditingMedicine
}) => {
  const initialMedicineState: Medicine = {
    disease_medicine_for: "1",
    medicine_id: "1",
    medicine_name: "",
    medicine_composition: "",
    in_taking_instructions: "",
    medicine_image: null,
    medicine_benefits: '',
    medicine_description: "",
  };

  const [medicine, setMedicine] = useState<Medicine>(initialMedicineState);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isModalOpen && !editingMedicine) {
      setMedicine(initialMedicineState);
      setImageFile(null);
      setImagePreview(null);
      setErrors({});
    } else if (editingMedicine) {
      setMedicine(editingMedicine);
      setImagePreview(editingMedicine.medicine_image_url || noMedicineImage.src);
    }
  }, [isModalOpen, editingMedicine]);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
  
    if (name === "medicine_name") {
      // Regular expression to allow only alphanumeric characters and spaces
      const sanitizedValue = value.replace(/[^a-zA-Z0-9\s]/g, '');
      setMedicine((prevMedicine) => ({ ...prevMedicine, [name]: sanitizedValue }));
      if (errors[name]) {
        setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
      }
    } else {
      setMedicine((prevMedicine) => ({ ...prevMedicine, [name]: value }));
      if (errors[name]) {
        setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
      }
    }
  };
  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    if (file && file.size > 5 * 1024 * 1024) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        medicine_image: "Image size should not exceed 5MB."
      }));
      setImageFile(null);
      setImagePreview(null);
      return;
    }
    setImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
    setErrors((prevErrors) => ({ ...prevErrors, medicine_image: "" }));
    setMedicine((prevMedicine) => ({ ...prevMedicine, medicine_image: file }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    if (!medicine.medicine_name) {
      newErrors.medicine_name = "Medicine Name is required.";
      isValid = false;
    }
    if (!medicine.medicine_composition) {
      newErrors.medicine_composition = "Composition is required.";
      isValid = false;
    }
    if (!medicine.in_taking_instructions) {
      newErrors.in_taking_instructions = "In-Taking Instructions are required.";
      isValid = false;
    }
    if (!medicine.medicine_benefits) {
      newErrors.medicine_benefits = "Benefits are required.";
      isValid = false;
    }
    if (!medicine.medicine_description) {
      newErrors.medicine_description = "Description is required.";
      isValid = false;
    }

    

    setErrors(newErrors);
    return isValid;
  };

  const addOrUpdateMedicineRecord = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateForm()) { 
      setLoading(true); 
  
      const formData = new FormData();
      formData.append("disease", medicine.disease_medicine_for);
      formData.append("medicine_name", medicine.medicine_name);
      formData.append("medicine_composition", medicine.medicine_composition);
      formData.append("in_taking_instructions", medicine.in_taking_instructions);
      if (medicine.medicine_benefits) {
        formData.append("medicine_benefits", medicine.medicine_benefits);
      }
      if (medicine.medicine_description) {
        formData.append("medicine_description", medicine.medicine_description);
      }
      if (imageFile) {
        formData.append("medicine_image", imageFile);
      }

      try {
        const url = editingMedicine ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-medicine-record/${medicine.medicine_id}/` : `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-medicine-record/`;
        const method = editingMedicine ? 'PUT' : 'POST';
        const response = await fetch(url, {
          method: method,
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          if (editingMedicine) {
            toast.dismiss();
            toast.success("Medicine data record is updated successfully");
            editMedicine(data);
            
          } else {
            toast.dismiss();
            toast.success("Medicine data is added successfully");
            addMedicine(data);
            
          }
        
            setIsModalOpen(false);
            setMedicine(initialMedicineState);
            setImageFile(null);
            setImagePreview(null);
            setErrors({});
            setLoading(false);
        
        } else {
          toast.dismiss();
          toast.error('Error submitting form. Please try again');
          setIsModalOpen(false);
          setMedicine(initialMedicineState);
          setImageFile(null);
          setImagePreview(null);
          setErrors({});
          setLoading(false);
        }
      } catch (error) {
        toast.dismiss();
        toast.error('Error submitting form. Please check your internet connection');
        setIsModalOpen(false);
        setMedicine(initialMedicineState);
        setImageFile(null);
        setImagePreview(null);
        setErrors({});
        setLoading(false);
      }
    }
  };

  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all w-[950px]  p-6">
      <span
        className="absolute top-2 right-2 cursor-pointer text-gray-600 text-2xl"
        onClick={() => {
          setIsModalOpen(false)
          setErrors({});
        }}
      >
        &times;
      </span>
        <h2 className="text-2xl text-center font-bold mb-4">
          {editingMedicine ? "Edit Medicine" : "Add New Medicine"}
        </h2>

        <form onSubmit={addOrUpdateMedicineRecord} className="space-y-4" encType="multipart/form-data">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-4 mt-4 ">
            {/* Disease Name Select Field */}
            <div className="flex-inline ">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="disease">
                Disease Name
              </label>
              <select
                id="disease"
                name="disease_medicine_for"
                value={medicine.disease_medicine_for}
                onChange={(e) => setMedicine({ ...medicine, disease_medicine_for: e.target.value })}
                className="w-full border border-gray-300 p-2 rounded"
              >
                <option value="0" disabled>Select Disease</option>
                <option value="1">Lumpy Skin Disease (Low Severity)</option>
                <option value="2">Lumpy Skin Disease (Moderate Severity)</option>
                <option value="3">Lumpy Skin Disease (High Severity)</option>
                <option value="4">Foot and Mouth Disease (Low Severity)</option>
                <option value="5">Foot and Mouth Disease (Moderate Severity)</option>
                <option value="6">Foot and Mouth Disease (High Severity)</option>
                <option value="7">Mastitis (Low Severity)</option>
                <option value="8">Mastitis (Moderate Severity)</option>
                <option value="9">Mastitis (High Severity)</option>
              </select>
              {errors.disease_medicine_for && <p className="text-red-500 text-sm mt-1">{errors.disease_medicine_for}</p>}
            </div>

            <div className="flex-inline ">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="medicineName">
                Medicine Name
              </label>
              <input
                type="text"
                id="medicineName"
                name="medicine_name"
                value={medicine.medicine_name}
                onChange={handleInputChange}
                className="w-full p-2 border rounded"
                placeholder="e.g,. MedicineABC"
                maxLength={25}
                minLength={3}
              />
              {errors.medicine_name && <p className="text-red-500 text-sm mt-1">{errors.medicine_name}</p>}
            </div>
            <div className="flex-inline ">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="composition">
                Composition
              </label>
              <input
                type="text"
                id="composition"
                name="medicine_composition"
                value={medicine.medicine_composition}
                onChange={handleInputChange}
                className="w-full p-2 border rounded"
                placeholder="e.g,. CompositionABC"
                maxLength={25}
                minLength={3}
              />
              {errors.medicine_composition && <p className="text-red-500 text-sm mt-1">{errors.medicine_composition}</p>}
            </div>
            <div className="flex-inline ">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="instructions">
                In-Taking Instructions
              </label>
              <textarea
                id="instructions"
                name="in_taking_instructions"
                value={medicine.in_taking_instructions}
                onChange={handleInputChange}
                className="w-full p-2 border rounded"
                placeholder="e.g,. Instructions ABC"
              
              />
              {errors.in_taking_instructions && <p className="text-red-500 text-sm mt-1">{errors.in_taking_instructions}</p>}
            </div>
            <div className="flex-inline ">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="benefits">
                Benefits
              </label>
              <textarea
                id="benefits"
                name="medicine_benefits"
                value={medicine.medicine_benefits}
                onChange={handleInputChange}
                className="w-full p-2 border rounded"
                placeholder="e.g,. Benefits ABC"
              />
              {errors.medicine_benefits && <p className="text-red-500 text-sm mt-1">{errors.medicine_benefits}</p>}
            </div>
            <div className="flex-inline ">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                name="medicine_description"
                value={medicine.medicine_description}
                onChange={handleInputChange}
                className="w-full p-2 border rounded"
                placeholder="e.g,. Description ABC"
              />
              {errors.medicine_description && <p className="text-red-500 text-sm mt-1">{errors.medicine_description}</p>}
            </div>

            <div className="flex-inline ">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="medicineImage">
                Medicine Image
              </label>
              <input
                type="file"
                id="medicineImage"
                name="medicine_image"
                onChange={handleImageUpload}
                className="w-full p-2 border rounded"
              />
              {errors.medicine_image && <p className="text-red-500 text-sm mt-1">{errors.medicine_image}</p>}
              {imagePreview && <img src={imagePreview} alt="Preview" className="mt-2 w-32 h-32 object-cover" />}
              <p className="text-gray-600 mt-2">{imageFile?.name}</p> {/* Display the file name */}
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setErrors({});
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded mr-2"
            >
              Cancel
            </button>
            
            <button
  type="submit"
  className={`px-4 py-2 flex items-center justify-center gap-2 bg-blue-500 text-white rounded hover:bg-blue-600 ${
    loading ? 'opacity-50 cursor-not-allowed' : ''
  }`}
  disabled={loading}
>
  {loading ? (
    <>
      <svg
        className="animate-spin h-5 w-5 text-white"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v4a4 4 0 100 8V4z"
        ></path>
      </svg>
      <span>{editingMedicine ? 'Updating Medicine' : 'Adding Medicine'}</span>
    </>
  ) : (
    <span>{editingMedicine ? 'Update Medicine' : 'Add Medicine'}</span>
  )}
</button>

          </div>
        </form>
      </div>
      <Toaster position="top-center" /> 
    </div>
  );
};

export default AddMedicineModal;



