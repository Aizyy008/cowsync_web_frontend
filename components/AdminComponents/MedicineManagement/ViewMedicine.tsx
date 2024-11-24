"use client";
import React from "react";
import { Medicine } from "../../../types/types";
import noImage from "../../../assets/no-medicine.jpeg";

interface ViewMedicineProps {
  Medicine: Medicine;
  onClose: () => void;
}

const ViewMedicine: React.FC<ViewMedicineProps> = ({ Medicine, onClose }) => {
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
        Medicine Details
      </h2>
      <div className="flex justify-center mb-4">
        <img
          src={Medicine.medicine_image_url ? Medicine.medicine_image_url : noImage.src}
          alt={Medicine.medicine_name}
          className="w-32 h-32 object-cover rounded-full border border-gray-300 shadow-md"
        />
      </div>
      <div className="space-y-2">
        <DetailItem label="Medicine ID" value={Medicine.medicine_id} />
        <DetailItem label="Medicine Name" value={Medicine.medicine_name} />
        <DetailItem label="Category" value={Medicine.medicine_composition} />
        <DetailItem  label="Dosage" value={Medicine.in_taking_instructions ? Medicine.in_taking_instructions.toString() : ""} />
        <DetailItem label="Benefits/Uses" value={Medicine.medicine_benefits ? Medicine.medicine_benefits?.toString() : "N/A"} />
        <DetailItem label="Description" value={Medicine.medicine_description ? Medicine.medicine_description?.toString() : "N/A"} />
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
  <div className="flex justify-between gap-1 text-gray-700">
    <span className="font-semibold">{label}:</span>
    <span className="text-right">{value}</span>
  </div>
);
};

export default ViewMedicine;