import React from 'react';
import { Cow } from '../../types/types';
import noImage from '../../assets/no-cow-image.png';
import Image from 'next/image';


interface ViewCowModalProps {
  Cow: Cow;
  onClose: () => void;
}

const ViewCow: React.FC<ViewCowModalProps> = ({ Cow, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl text-center mb-4">Cow Details</h2>
        <div className="mb-4">
        <img src={Cow.cow_image_url || noImage.src} alt={Cow.breed} className="w-16 h-16 object-cover rounded-full mx-auto" />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {Cow.cowID}
        </div>
        <div className="mb-4">
          <strong>Cow Breed:</strong> {Cow.breed}
        </div>
        <div className="mb-4">
          <strong>Age:</strong> {Cow.age}
        </div>
        <div className="mb-4">
          <strong>Weight:</strong> {Cow.weight}
        </div>
        <div className="mb-4">
          <strong>Date Of Entry:</strong> {Cow.date_of_entry}
        </div>
        <button
          onClick={onClose}
          className="bg-blue-500 text-white px-4 py-2 rounded mt-4"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ViewCow;
