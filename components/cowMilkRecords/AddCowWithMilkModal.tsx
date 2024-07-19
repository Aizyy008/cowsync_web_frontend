import React, { useState, useEffect } from 'react';
import { CowWithMilk } from '../../types/types';

interface AddCowWithMilkModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addCowWithMilk: (cow: CowWithMilk) => void;
  editCowWithMilk: (cow: CowWithMilk) => void;
  editingCowWithMilk: CowWithMilk | null;
}

const AddCowWithMilkModal: React.FC<AddCowWithMilkModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addCowWithMilk,
  editCowWithMilk,
  editingCowWithMilk,
}) => {
  const initialCowWithMilkState: CowWithMilk = {
    id: '',
    breed: '',
    age: null,
    weight: null,
    dateOfEntry: '',
    milkProduction: null,
    dateOfCollection: new Date().toISOString().split('T')[0],
    image: '',
  };

  const [cowWithMilk, setCowWithMilk] = useState<CowWithMilk>(initialCowWithMilkState);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (isModalOpen && !editingCowWithMilk) {
      setCowWithMilk(initialCowWithMilkState);
    } else if (editingCowWithMilk) {
      const editedCowWithMilk: CowWithMilk = {
        ...editingCowWithMilk,
        milkProduction: editingCowWithMilk.milkProduction === 0 ? null : editingCowWithMilk.milkProduction,
      };
      setCowWithMilk(editedCowWithMilk);
    }
  }, [isModalOpen, editingCowWithMilk]);
  

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const newCowWithMilk: CowWithMilk = {
      ...cowWithMilk,
      milkProduction: cowWithMilk.milkProduction !== null ? Number(cowWithMilk.milkProduction) : null, // Ensure milkProduction is a number or null
      image: imageFile ? URL.createObjectURL(imageFile) : '',
    };

    if (editingCowWithMilk) {
      editCowWithMilk(newCowWithMilk);
    } else {
      addCowWithMilk(newCowWithMilk);
    }

    setIsModalOpen(false);
  };

  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
        <h2 className="text-2xl font-bold mb-4">{editingCowWithMilk ? 'Edit Cow with Milk Entry' : 'Add Cow with Milk Entry'}</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="id">ID</label>
              <input
                type="text"
                id="id"
                value={cowWithMilk.id}
                readOnly
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="breed">Breed</label>
              <input
                type="text"
                id="breed"
                value={cowWithMilk.breed}
                onChange={(event) => setCowWithMilk({ ...cowWithMilk, breed: event.target.value })}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="milkProduction">Milk Production (liter)</label>
              <input
                type="number"
                id="milkProduction"
                value={cowWithMilk.milkProduction !== null ? cowWithMilk.milkProduction.toString() : ''}
                onChange={(event) => setCowWithMilk({ ...cowWithMilk, milkProduction: Number(event.target.value) })}
                className="w-full p-2 border rounded"
              />
            </div>
            <div className="">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="dateOfCollection">Date of Collection</label>
              <input
                type="date"
                id="dateOfCollection"
                value={cowWithMilk.dateOfCollection}
                onChange={(event) => setCowWithMilk({ ...cowWithMilk, dateOfCollection: event.target.value })}
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
                readOnly
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="imageFile">Upload Image</label>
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
              {editingCowWithMilk ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddCowWithMilkModal;
