import React from 'react';
import { Medicine } from '../../../types/types';

interface ViewMedicineProps {
  Medicine: Medicine;
  onClose: () => void;
}

const ViewMedicine: React.FC<ViewMedicineProps> = ({ Medicine, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl mb-4">Medicine Details</h2>
        <div className="mb-4">
          <img src={Medicine.image} alt={Medicine.medicineName} className="w-16 h-16 object-cover rounded-full mx-auto" />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {Medicine.id}
        </div>
        <div className="mb-4">
          <strong>Medicine Name:</strong> {Medicine.medicineName}
        </div>
        <div className="mb-4">
          <strong>Category:</strong> {Medicine.category}
        </div>
        <div className="mb-4">
          <strong>Dosage:</strong> {Medicine.dosage ? Medicine.dosage.toString() : ''}
        </div>
        <div className="mb-4">
          <strong>Benefits/Uses:</strong> {Medicine.benefits}
        </div>
        <div className="mb-4">
          <strong>Description:</strong> {Medicine.description }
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

export default ViewMedicine;
