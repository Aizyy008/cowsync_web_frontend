import React from 'react';
import { VetDoctor } from '../../../types/types';

interface ViewVetDoctorModalProps {
  VetDoctor: VetDoctor;
  onClose: () => void;
}

const ViewVetDoctor: React.FC<ViewVetDoctorModalProps> = ({ VetDoctor, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl mb-4">VetDoctor Details</h2>
        <div className="mb-4">
          <img src={VetDoctor.image} alt={VetDoctor.gender} className="w-16 h-16 object-cover rounded-full mx-auto" />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {VetDoctor.id}
        </div>
        <div className="mb-4">
          <strong>Full Name:</strong> {VetDoctor.fullName}
        </div>
        <div className="mb-4">
          <strong>Specialty:</strong> {VetDoctor.specialty}
        </div>
        <div className="mb-4">
          <strong>Email:</strong> {VetDoctor.email}
        </div>
        <div className="mb-4">
          <strong>Phone No:</strong> {VetDoctor.phoneNo ? VetDoctor.phoneNo.toString() : ''}
        </div>
        <div className="mb-4">
          <strong>Experience:</strong> {VetDoctor.experience}
        </div>
        <div className="mb-4">
          <strong>Gender:</strong> {VetDoctor.gender}
        </div>
        <div className="mb-4">
          <strong>Status:</strong> {VetDoctor.status ? 'Active' : 'Inactive'}
        </div>
        <div className="mb-4">
          <strong>Date Of Registration:</strong> {VetDoctor.dateOfRegistration}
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

export default ViewVetDoctor;
