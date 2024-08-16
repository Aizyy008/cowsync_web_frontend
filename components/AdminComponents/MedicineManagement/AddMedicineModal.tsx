'use client';

import React, { useState, useEffect,ChangeEvent, FocusEvent, FormEvent } from "react";
import { Medicine, MedicinePayload } from "../../../types/types";

interface AddMedicineModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addMedicine: (medicine: Medicine) => void;
  editMedicine: (medicine: Medicine) => void;
  editingMedicine: Medicine | null;
  setEditingMedicine: React.Dispatch<React.SetStateAction<Medicine | null>>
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
    medicine_id:"1",
    medicine_name: "",
    medicine_composition: "",
    in_taking_instructions: "",
    medicine_image: null, // No placeholder initially
    medicine_benefits: '',
    medicine_description: "",
  };

  const [medicine, setMedicine] = useState<Medicine>(initialMedicineState);
  const [imageFile, setImageFile] = useState<File | null>(null);


  useEffect(() => {
    if (isModalOpen && !editingMedicine) {
      setMedicine(initialMedicineState);
      setImageFile(null);
    } else if (editingMedicine) {
      setMedicine(editingMedicine);
    }
    return () => {
      setMedicine(initialMedicineState);

    };
  }, [isModalOpen, editingMedicine]);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setMedicine((prevMedicine) => ({ ...prevMedicine, [name]: value }));
  };

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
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

    return isValid;
  };
  const addOrUpdateMedicineRecord = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert("Adding or Updating medicine");

    if (validateForm()) {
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
        alert("URL is: "+url);
        const response = await fetch(url, {
          method: method,
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          if (editingMedicine) {
            editMedicine(data);
            alert("Medicine data is updated");
          } else {
            addMedicine(data);
            alert("Medicine data is added");
          }
          setIsModalOpen(false);
        } else {
          console.error('Submit error:', response.statusText);
        }
      } catch (error) {
        console.error('Error submitting form:', error);
      }
    }
  };


  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
        <h2 className="text-2xl font-bold mb-4">
          {editingMedicine ? "Edit Medicine" : "Add New Medicine"}
        </h2>

        <form onSubmit={addOrUpdateMedicineRecord} className="space-y-4" encType="multipart/form-data">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            {/* Disease Name Select Field */}
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="diseaseName">
                Disease Name
              </label>
              <select
                id="disease"
                name="disease"
                value={medicine.disease_medicine_for}
                onChange={(e) => setMedicine({ ...medicine, disease_medicine_for: e.target.value })}
                className="w-full border border-gray-300 p-2 rounded"
              >
                <option value="0" disabled selected>Select Disease</option>
                <option value="1">Lumpy Skin Disease (Low Severity)</option>
                <option value="2">Lumpy Skin Disease (Moderate Severity)</option>
                <option value="3">Lumpy Skin Disease (High Severity)</option>
                <option value="7">Foot and Mouth Disease (Low Severity)</option>
                <option value="8">Foot and Mouth Disease (Moderate Severity)</option>
                <option value="9">Foot and Mouth Disease (High Severity)</option>
                <option value="11">Mastitis (Low Severity)</option>
                <option value="12">Mastitis (Moderate Severity)</option>
                <option value="13">Mastitis (High Severity)</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="medicineName">
                Medicine Name
              </label>
              <input
                type="text"
                id="medicineName"
                name="medicine_name"
                value={medicine.medicine_name}
                onChange={(event) => setMedicine({ ...medicine, medicine_name: event.target.value })}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="composition">
                Composition
              </label>
              <input
                type="text"
                id="composition"
                name="medicine_composition"
                value={medicine.medicine_composition}
                onChange={(event) => setMedicine({ ...medicine, medicine_composition: event.target.value })}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="instructions">
                In-Taking Instructions
              </label>
              <input
                type="text"
                id="instructions"
                name="in_taking_instructions"
                value={medicine.in_taking_instructions}
                onChange={(event) => setMedicine({ ...medicine, in_taking_instructions: event.target.value })}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="benefits">
                Benefits
              </label>
              <textarea
                rows={5}
                id="benefits"
                name="medicine_benefits"
                value={medicine.medicine_benefits}
                onChange={(event) => setMedicine({ ...medicine, medicine_benefits: event.target.value })}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="description">
                Description
              </label>
              <textarea
                rows={5}
                id="description"
                name="medicine description"
                value={medicine.medicine_description}
                onChange={(event) => setMedicine({ ...medicine, medicine_description: event.target.value })}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="imageFile">
                Upload Image
              </label>
              <input
                type="file"
                id="imageFile"
                name="medicine_image"
                accept="image/*"
                onChange={handleImageUpload}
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
              {editingMedicine ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMedicineModal;