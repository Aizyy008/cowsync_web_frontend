import React from "react";
import { Farm } from "../../../types/types";
import noImage from "../../../assets/no-farm.png";
import Image from "next/image";

interface ViewFarmProps {
  Farm: Farm; 
  onClose: () => void;
}

const ViewFarm: React.FC<ViewFarmProps> = ({ Farm, onClose }) => {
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
        Farm Overview
      </h2>
      <div className="flex justify-center mb-4">
          <img
            src={
              Farm.farm_image_url != null ? Farm.farm_image_url : noImage.src
            }
            alt={Farm.farm_name}
            className="w-32 h-32 object-cover rounded-full border border-gray-300 shadow-md"
          />
         </div>
        <div className="space-y-2">
          <DetailItem label="Farm ID" value={Farm.farmID.toString()} />
          <DetailItem label="Owner ID" value={Farm.farmer ? Farm.farmer.toString() : "No owner"} />

          <DetailItem label="Owner Name" value={Farm.farmer_name} />
          <DetailItem label="Farm Title" value={Farm.farm_name} />
          <DetailItem label="Location" value={Farm.farm_location} />
          <DetailItem label="Total Cows" value={Farm.total_cows ? Farm.total_cows.toString() : "0"} />
          <DetailItem label="Total Milk Production (Liters)" value={Farm.total_milk_production ? Farm.total_milk_production.toString() : "N/A"} />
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

export default ViewFarm;