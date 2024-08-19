import React, { useState, ChangeEvent, FormEvent } from 'react';
import ReactDOM from 'react-dom';
import { FaPlus } from 'react-icons/fa6';
import Image from 'next/image';

interface CreateFarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateFarm: (name: string, location: string, image: File | null , e: FormEvent) => void;
}

const CreateFarmModal: React.FC<CreateFarmModalProps> = ({ isOpen, onClose, onCreateFarm }) => {
  const [farmName, setFarmName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [farmImage, setFarmImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFarmImage(file);

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onCreateFarm(farmName, farmLocation,farmImage, e);
  };

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <>
      <div
        className="fixed inset-0 bg-gray-800 bg-opacity-75 z-40"
        onClick={onClose}
      />
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6 relative">
          <button
            className="absolute top-2 right-2 text-gray-600 text-2xl"
            onClick={onClose}
          >
            &times;
          </button>
          <h2 className="text-2xl font-bold mb-4">Create New Farm</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Farm Name</label>
              <input
                id="name"
                name="name"
                type="text"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                required
                maxLength={20}
                minLength={5}
              />
            </div>
            <div className="mb-4">
              <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location</label>
              <input
                id="location"
                name="location"
                type="text"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                value={farmLocation}
                onChange={(e) => setFarmLocation(e.target.value)}
                required
                maxLength={80}
                minLength={5}
              />
            </div>
            <div className="mb-4">
              <label htmlFor="image" className="block text-sm font-medium text-gray-700">Farm Image</label>
              <input
                id="image"
                name="image"
                type="file"
                accept="image/*"
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                onChange={handleImageChange}
              />
              {imagePreview && (
                <div className="mt-4">
                  <Image src={imagePreview} alt="Image Preview" width={100} height={100} className="rounded-md" />
                </div>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Create Farm
            </button>
          </form>
        </div>
      </div>
    </>,
    document.body
  );
};

export default CreateFarmModal;
