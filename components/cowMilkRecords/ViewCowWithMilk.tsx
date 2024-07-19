import React from 'react';
import { CowWithMilk } from '../../types/types';

interface ViewCowWithMilkModalProps {
  CowWithMilk: CowWithMilk;
  onClose: () => void;
}

const ViewCowWithMilk: React.FC<ViewCowWithMilkModalProps> = ({ CowWithMilk, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl mb-4">Cow With Milk Details</h2>
        <div className="mb-4">
          <img src={CowWithMilk.image} alt={CowWithMilk.id} className="w-16 h-16 object-cover rounded-full mx-auto" />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {CowWithMilk.id}
        </div>
        <div className="mb-4">
          <strong>Cow Breed:</strong> {CowWithMilk.breed}
        </div>
        <div className="mb-4">
          <strong>Milk Production:</strong> {CowWithMilk.milkProduction}
        </div>
        <div className="mb-4">
          <strong>Date Of Collection:</strong> {CowWithMilk.dateOfCollection}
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

export default ViewCowWithMilk;
