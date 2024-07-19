import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Cow } from '../../types/types';

interface AddCowModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addCow: (cow: Cow) => void;
  editCow: (cow: Cow) => void;
  editingCow: Cow | null;
}

const AddCowModal: React.FC<AddCowModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addCow,
  editCow,
  editingCow,
}) => {
  const initialCowState: Cow = useMemo(() => ({
    id: '',
    breed: '',
    age: null,
    weight: null,
    dateOfEntry: new Date().toISOString().split('T')[0],
    image: '',
  }), []);

  const [cow, setCow] = useState<Cow>(initialCowState);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (editingCow) {
      const editedCow: Cow = {
        ...editingCow,
        age: editingCow.age === 0 ? null : editingCow.age,
        weight: editingCow.weight === 0 ? null : editingCow.weight,
      };
      setCow(editedCow);
    } else {
      setCow(initialCowState);
    }
  }, [editingCow, isModalOpen, initialCowState]);

  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
  }, []);

  const handleSubmit = useCallback((event: React.FormEvent) => {
    event.preventDefault();

    const newCow: Cow = {
      ...cow,
      weight: cow.weight !== null ? Number(cow.weight) : null,
      image: imageFile ? URL.createObjectURL(imageFile) : '',
    };

    if (editingCow) {
      editCow(newCow);
    } else {
      addCow(newCow);
    }

    setIsModalOpen(false);
  }, [cow, imageFile, editingCow, editCow, addCow, setIsModalOpen]);

  if (!isModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
        <h2 className="text-2xl font-bold mb-4">{editingCow ? 'Edit Cow Entry' : 'Add Cow Entry'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="id">ID</label>
              <input
                type="text"
                id="id"
                value={cow.id}
                readOnly
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="breed">Breed</label>
              <input
                type="text"
                id="breed"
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
                value={cow.age !== null ? cow.age.toString() : ''}
                onChange={(e) => setCow({ ...cow, age: e.target.value !== '' ? Number(e.target.value) : null })}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="weight">Weight (kg)</label>
              <input
                type="number"
                id="weight"
                value={cow.weight !== null ? cow.weight.toString() : ''}
                onChange={(e) => setCow({ ...cow, weight: e.target.value !== '' ? Number(e.target.value) : null })}
                className="w-full p-2 border rounded"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="dateOfEntry">Date of Entry</label>
              <input
                type="text"
                id="dateOfEntry"
                value={cow.dateOfEntry}
                readOnly
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="imageFile">Upload Image</label>
              <input
                type="file"
                id="imageFile"
                onChange={handleImageUpload}
                className="w-full p-2 border rounded"
                accept="image/*"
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
              {editingCow ? 'Save Changes' : 'Add Cow'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCowModal;
