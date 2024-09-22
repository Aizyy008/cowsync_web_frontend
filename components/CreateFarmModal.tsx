import React, { useState, ChangeEvent, FormEvent } from 'react';
import ReactDOM from 'react-dom';
import { FaPlus } from 'react-icons/fa6';
import Image from 'next/image';

interface CreateFarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateFarm: (name: string, location: string, image: File | null, e: FormEvent) => void;
}

const CreateFarmModal: React.FC<CreateFarmModalProps> = ({ isOpen, onClose, onCreateFarm }) => {
  const [farmName, setFarmName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [farmImage, setFarmImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [errors, setErrors] = useState<{ farmName?: string; farmLocation?: string; farmImage?: string }>({});
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    if (file) {
      if (file.size > 5 * 1024 * 1024) { // Check if image is more than 5MB
        setErrors((prevErrors) => ({ ...prevErrors, farmImage: 'Image must be less than 5MB.' }));
        return;
      }
      setFarmImage(file);
      setErrors((prevErrors) => ({ ...prevErrors, farmImage: '' }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setFarmImage(null);
      setImagePreview(null);
      setErrors((prevErrors) => ({ ...prevErrors, farmImage: 'Image is required.' }));
    }
  };
  const handleFarmNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // Updated regex to allow spaces in between alphabets
    if (/^[a-zA-Z\s]*$/.test(value)) {
      setFarmName(value);
      setErrors((prevErrors) => ({ ...prevErrors, farmName: '' }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, farmName: 'Farm name can only contain alphabets and spaces.' }));
    }
  };


  const handleFarmLocationChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (value.length === 0 || /^[a-zA-Z][a-zA-Z0-9\s]*$/.test(value)) {
      setFarmLocation(value);
      setErrors((prevErrors) => ({ ...prevErrors, farmLocation: '' }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, farmLocation: 'Location must start with an alphabet and can contain alphabets, numbers, and spaces.' }));
    }
  };

  const validateForm = (): boolean => {
    let valid = true;
    const newErrors: { farmName?: string; farmLocation?: string; farmImage?: string } = {};

    // Farm Name Validation
    if (!farmName) {
      newErrors.farmName = 'Farm name is required.';
      valid = false;
    } else if (!/^[a-zA-Z][a-zA-Z0-9\s]{0,39}$/.test(farmName)) {
      newErrors.farmName = 'Farm name must start with an alphabet and can only contain alphabets, numbers, and spaces (max 40 characters).';
      valid = false;
    }

    // Farm Location Validation
    if (!farmLocation) {
      newErrors.farmLocation = 'Farm location is required.';
      valid = false;
    } else if (/^[^\w\s]+$/.test(farmLocation)) {
      newErrors.farmLocation = 'Location cannot consist only of special characters.';
      valid = false;
    } else if (/^\d+$/.test(farmLocation)) {
      newErrors.farmLocation = 'Location cannot consist only of numbers.';
      valid = false;
    } else if (farmLocation.length > 150) {
      newErrors.farmLocation = 'Location must be less than 150 characters.';
      valid = false;
    }




    setErrors(newErrors);
    return valid;
  };
  const resetForm = () => {
    setFarmName('');
    setFarmLocation('');
    setFarmImage(null);
    setImagePreview(null);
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onCreateFarm(farmName, farmLocation, farmImage, e);
    }
  };
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <>
      <div
        className="fixed inset-0 bg-gray-800 bg-opacity-75 z-40"
        onClick={resetForm}
      />
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6 relative">
          <button
            className="absolute top-2 right-2 text-gray-600 text-2xl"
            onClick={handleClose}
          >
            &times;
          </button>
          <h2 className="text-2xl font-bold text-center mb-4">Create New Farm</h2>
          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <div className="mb-4">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Farm Name</label>
              <input
                id="name"
                name="name"
                type="text"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                value={farmName}
                onChange={handleFarmNameChange}
                maxLength={40}
                minLength={5}
              />
              {errors.farmName && <p className="text-red-500 text-xs">{errors.farmName}</p>}
            </div>
            <div className="mb-4">
              <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location</label>
              <input
                id="location"
                name="location"
                type="text"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                value={farmLocation}
                onChange={handleFarmLocationChange}
                maxLength={100}
                minLength={5}

              />
              {errors.farmLocation && <p className="text-red-500 text-xs">{errors.farmLocation}</p>}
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
              {errors.farmImage && <p className="text-red-500 text-xs">{errors.farmImage}</p>}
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
