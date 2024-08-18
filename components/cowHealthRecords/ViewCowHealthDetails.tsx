import React from 'react';
import { CowHealth } from '../../types/types';

interface ViewCowHealthModalProps {
  CowHealth: CowHealth;
  onClose: () => void;
}

const ViewCowHealth: React.FC<ViewCowHealthModalProps> = ({ CowHealth, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl text-center mb-4">Cow With Milk Details</h2>
        <div className="mb-4">
          {/* <img src={CowHealth.image} alt={CowHealth.id} className="w-16 h-16 object-cover rounded-full mx-auto" /> */}
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {CowHealth.cowID}
        </div>
        <div className="mb-4">
          <strong>Full Name:</strong> {CowHealth.breed}
        </div>
        <div className="mb-4">
          <strong>Milk Production:</strong> {CowHealth.milk_amount}
        </div>
        <div className="mb-4">
          <strong>Date of Entry:</strong> {CowHealth.date_of_entry}
        </div>
        <div className="mb-4">
          <strong>Health Rate:</strong> {CowHealth.healthRate}
        </div>
        <div className="mb-4">
          <strong>Health Status:</strong> {CowHealth.healthstatus}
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

export default ViewCowHealth;
