import React from "react";
import { Farm } from "../../../types/types";
import noImage from "../../../assets/no-farm.png";
import Image from "next/image";

interface ViewFarmProps {
  Farm: Farm; // Changed from Farm to farm to match the prop name in FarmRecord
  onClose: () => void;
}

const ViewFarm: React.FC<ViewFarmProps> = ({ Farm, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl text-center mb-4">Farm Details</h2>
        <div className="mb-4">
          <img
            src={
              Farm.farm_image_url != null ? Farm.farm_image_url : noImage.src
            }
            alt={Farm.farm_name}
            className="w-16 h-16 object-cover rounded-full mx-auto"
          />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {Farm.farmID}
        </div>
        <div className="mb-4">
          <strong>Farmer ID:</strong> {Farm.farmer}
        </div>
        <div className="mb-4">
          <strong>Farmer Name:</strong> {Farm.farmer_name}
        </div>
        <div className="mb-4">
          <strong>Farm Name:</strong> {Farm.farm_name}
        </div>
        <div className="mb-4">
          <strong>Owner Name:</strong> {Farm.farmer_name}
        </div>
        <div className="mb-4">
          <strong>Total Cows:</strong>{" "}
          {Farm.total_cows ? Farm.total_cows.toString() : "0"}
        </div>
        <div className="mb-4">
          <strong>Milk Production:</strong>{" "}
          {Farm.total_milk_production
            ? Farm.total_milk_production.toString()
            : "N/A"}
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
