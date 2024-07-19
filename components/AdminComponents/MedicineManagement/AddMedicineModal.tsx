import React, { useState, useEffect } from "react";
import { Medicine } from "../../../types/types";

interface AddMedicineModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addMedicine: (Medicine: Medicine) => void;
  editMedicine: (Medicine: Medicine) => void;
  editingMedicine: Medicine | null;
}

const AddMedicineModal: React.FC<AddMedicineModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addMedicine,
  editMedicine,
  editingMedicine,
}) => {
  const initialMedicineState: Medicine = {
    id: "",
    medicineName: "",
    category: "",
    dosage: null,
    image: "",
    benefits: '',
    description: "",
  };

  const [Medicine, setMedicine] = useState<Medicine>(initialMedicineState);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (isModalOpen && !editingMedicine) {
      setMedicine(initialMedicineState);
    } else if (editingMedicine) {
      const editedMedicine: Medicine = {
        ...editingMedicine,
        dosage: editingMedicine.dosage === 0 ? null : editingMedicine.dosage,
      };
      setMedicine(editedMedicine);
    }
  }, [isModalOpen, editingMedicine]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const newMedicine: Medicine = {
      ...Medicine,
      dosage: Medicine.dosage !== null ? Number(Medicine.dosage) : null, // Ensure dosage is a number or null
      image: imageFile ? URL.createObjectURL(imageFile) : "",
    };

    if (editingMedicine) {
      editMedicine(newMedicine);
    } else {
      addMedicine(newMedicine);
    }

    setIsModalOpen(false);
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="id"
              >
                ID
              </label>
              <input
                type="text"
                id="id"
                value={Medicine.id}
                readOnly
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="medicineName"
              >
                Medicine Name
              </label>
              <input
                type="text"
                id="medicineName"
                value={Medicine.medicineName}
                onChange={(event) =>
                  setMedicine({ ...Medicine, medicineName: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="category"
              >
                Category
              </label>
              <input
                type="text"
                id="category"
                value={Medicine.category}
                onChange={(event) =>
                  setMedicine({ ...Medicine, category: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="dosage"
              >
                {" "}
                dosage{" "}
              </label>
              <input
                type="number"
                id="dosage"
                value={
                  Medicine.dosage !== null ? Medicine.dosage.toString() : ""
                }
                onChange={(event) =>
                  setMedicine({
                    ...Medicine,
                    dosage: Number(event.target.value),
                  })
                }
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="benefits"
              >
                benefits/Uses
              </label>
              <textarea
              rows={5}
              cols={8}
                id="benefits"
                value={Medicine.benefits}
                onChange={(event) =>
                  setMedicine({ ...Medicine, benefits: event.target.value })
                }
                className="w-full p-2 border rounded"
                
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="description"
              >
                Description
              </label>
              <textarea
              rows={5}
              cols={8}
                id="Description"
                value={Medicine.description}
                onChange={(event) =>
                  setMedicine({ ...Medicine, description: event.target.value })
                }
                className="w-full p-2 border rounded"
                
              />
            </div>
            <div className="sm:col-span-2">
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="imageFile"
              >
                Upload Image
              </label>
              <input
                type="file"
                id="imageFile"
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
