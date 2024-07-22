import React from 'react';
import { Farm } from '../../../types/types';
import noImage from "../../../assets/no-image.png";


interface ViewFarmProps {
  farm: Farm; // Changed from Farm to farm to match the prop name in FarmRecord
  onClose: () => void;
}

const ViewFarm: React.FC<ViewFarmProps> = ({ farm, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl mb-4">Farm Details</h2>
        <div className="mb-4">
          <img src={farm.farm_image ? ((process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL || "") + farm.farm_image ): noImage.src} alt={farm.farm_name} className="w-16 h-16 object-cover rounded-full mx-auto" />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {farm.farmID}
        </div>
        <div className="mb-4">
          <strong>Farm Name:</strong> {farm.farm_name}
        </div>
        <div className="mb-4">
          <strong>Owner Name:</strong> {farm.farmer_name}
        </div>
        <div className="mb-4">
          <strong>Total Cows:</strong> {farm.total_cows ? farm.total_cows.toString() : '0'}
        </div>
        <div className="mb-4">
          <strong>Milk Production:</strong> {farm.total_milk_production ? farm.total_milk_production.toString() : ''}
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
