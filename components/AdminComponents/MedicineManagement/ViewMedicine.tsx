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
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl text-center mb-4">Medicine Details</h2>
        <div className="mb-4">
          <img
            src={
              Medicine.medicine_image_url != null
                ? Medicine.medicine_image_url
                : noImage.src
            }
            alt={Medicine.medicine_name}
            className="w-16 h-16 object-cover rounded-full mx-auto"
          />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {Medicine.medicine_id}
        </div>
        <div className="mb-4">
          <strong>Medicine Name:</strong> {Medicine.medicine_name}
        </div>
        <div className="mb-4">
          <strong>Category:</strong> {Medicine.medicine_composition}
        </div>
        <div className="mb-4">
          <strong>Dosage:</strong>{" "}
          {Medicine.in_taking_instructions
            ? Medicine.in_taking_instructions.toString()
            : ""}
        </div>
        <div className="mb-4">
          <strong>Benefits/Uses:</strong> {Medicine.medicine_benefits}
        </div>
        <div className="mb-4">
          <strong>Description:</strong> {Medicine.medicine_description}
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
