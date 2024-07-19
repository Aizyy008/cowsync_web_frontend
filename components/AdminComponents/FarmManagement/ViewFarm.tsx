import React from 'react';
import { Farm } from '../../../types/types';

interface ViewFarmProps {
  Farm: Farm;
  onClose: () => void;
}

const ViewFarm: React.FC<ViewFarmProps> = ({ Farm, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl mb-4">Farm Details</h2>
        <div className="mb-4">
          <img src={Farm.image} alt={Farm.farmName} className="w-16 h-16 object-cover rounded-full mx-auto" />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {Farm.id}
        </div>
        <div className="mb-4">
          <strong>Farm Name:</strong> {Farm.farmName}
        </div>
        <div className="mb-4">
          <strong>Owner Name:</strong> {Farm.ownerName}
        </div>
        <div className="mb-4">
          <strong>Total Cows:</strong> {Farm.totalCows ? Farm.totalCows.toString() : ''}
        </div>
        <div className="mb-4">
          <strong>Milk Production:</strong> {Farm.milkProduction ? Farm.milkProduction.toString() : ''}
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

export default ViewFarm;
