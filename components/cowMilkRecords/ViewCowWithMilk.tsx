/* eslint-disable react/no-unescaped-entities */
'use client';
import React from 'react';
import { CowWithMilk } from '../../types/types';
import noImage from '../../assets/no-cow-image.png';
import Image from 'next/image';


interface ViewCowWithMilkModalProps {
  CowWithMilk: CowWithMilk;
  onClose: () => void;
}

const ViewCowWithMilk: React.FC<ViewCowWithMilkModalProps> = ({ CowWithMilk, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-60">
    <div className="bg-white rounded-lg p-8 w-full max-w-md shadow-lg transform transition-transform duration-300">
      <span
        className="absolute top-2 right-2 cursor-pointer text-gray-600 text-2xl"
        onClick={onClose}
      >
        &times;
      </span>
      
      <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
        Cow's Milk Details
      </h2>

      <div className="flex justify-center mb-4">
        <img 
          src={CowWithMilk.cow_image_url || noImage.src} 
          alt={CowWithMilk.breed} 
          className="w-32 h-32 object-cover rounded-full border border-gray-300 shadow-md" 
        />
      </div>

      <div className="space-y-2">
        <DetailItem label="Cow ID" value={CowWithMilk.cowID.toString()} />
        <DetailItem label="Cow Breed" value={CowWithMilk.breed} />
        <DetailItem label="Milk Production" value={`${CowWithMilk.milk_amount} ${CowWithMilk.milk_amount_unit}`} />
        <DetailItem label="Date Of Collection" value={CowWithMilk.date_of_collection} />
      </div>

      <button
        onClick={onClose}
        className="w-full bg-blue-600 text-white font-medium px-4 py-2 rounded-lg mt-6 transition duration-200 hover:bg-blue-700 shadow-md"
      >
        Close
      </button>
    </div>
  </div>
);
};

const DetailItem: React.FC<{ label: string; value: string }> = ({ label, value }) => {
return (
  <div className="flex justify-left gap-3 text-gray-700">
    <span className="font-semibold">{label}:</span>
    <span className="text-right">{value}</span>
  </div>
);
};

export default ViewCowWithMilk;