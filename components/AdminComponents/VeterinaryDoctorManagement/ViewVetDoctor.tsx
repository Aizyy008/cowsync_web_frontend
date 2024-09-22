'use client';

import React from 'react';
import { VetDoctor } from '../../../types/types';
import noImage from '../../../assets/no-user-image.png';
import Image from 'next/image';


interface ViewVetDoctorModalProps {
  VetDoctor: VetDoctor;
  onClose: () => void;
}

const ViewVetDoctor: React.FC<ViewVetDoctorModalProps> = ({ VetDoctor, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl text-center mb-4">VetDoctor Details</h2>
        <div className="mb-4">
        <img src={VetDoctor.veterinary_image_url != null ?  VetDoctor.veterinary_image_url : noImage.src} alt={VetDoctor.first_name} className="w-16 h-16 object-cover rounded-full mx-auto" />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {VetDoctor.veterinarianID}
        </div>
        <div className="mb-4">
          <strong>Clinic Name:</strong> {VetDoctor.first_name+" "+VetDoctor.last_name}
        </div>
        <div className="mb-4">
          <strong>Clinic Location:</strong> {VetDoctor.veterinarian_address}
        </div>
        <div className="mb-4">
          <strong>Specialty:</strong> {VetDoctor.speciality}
        </div>
        <div className="mb-4">
          <strong>Email:</strong> {VetDoctor.email}
        </div>
        <div className="mb-4">
          <strong>Contact No:</strong> {VetDoctor.contact_number ? VetDoctor.contact_number : 'N/A'}
        </div>
        <div className="mb-4">
          <strong>Appointment Fees:</strong> {VetDoctor.appointment_fees ? 'Rs. '+ VetDoctor.appointment_fees : 'N/A'}
        </div>
        <div className="mb-4">
          <strong>Availability Timings:</strong> {VetDoctor.availability_timing ? VetDoctor.availability_timing : 'N/A'}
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
