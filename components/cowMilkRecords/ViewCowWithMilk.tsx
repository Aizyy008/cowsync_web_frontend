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
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl text-center mb-4">Cow's Milk Details</h2>
        <div className="mb-4">
          
        <img src={CowWithMilk.cow_image_url || noImage.src} alt={CowWithMilk.breed} className="w-16 h-16 object-cover rounded-full mx-auto" />
        </div>
        <div className="mb-4">
          <strong>Cow ID:</strong> {CowWithMilk.cowID}
        </div>
        <div className="mb-4">
          <strong>Cow Breed:</strong> {CowWithMilk.breed}
        </div>
        <div className="mb-4">
          <strong>Milk Production:</strong> {CowWithMilk.milk_amount} {CowWithMilk.milk_amount_unit}
        </div>
        <div className="mb-4">
          <strong>Date Of Collection:</strong> {CowWithMilk.date_of_collection}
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
