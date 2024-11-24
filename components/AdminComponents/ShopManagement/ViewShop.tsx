"use client";

import React from "react";
import { Shop } from "../../../types/types";
import noImage from "../../../assets/no-shop.png";

interface ViewShopProps {
  Shop: Shop;
  onClose: () => void;
}

const ViewShop: React.FC<ViewShopProps> = ({ Shop, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md shadow-lg transform transition-transform duration-300">
    <span
        className="absolute top-2 right-2 cursor-pointer text-gray-600 text-2xl"
        onClick={onClose} 
      >
        &times;
      </span>
        <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
          Shop Details
        </h2>
        <div className="flex flex-col items-center mb-4">
          <img
            src={Shop.shop_image_url ? Shop.shop_image_url : noImage.src}
            alt={Shop.shop_name}
            className="w-24 h-24 object-cover rounded-full border border-gray-300 shadow-md"
          />
          <div className="text-sm text-gray-600 mt-2">
            <strong>Ratings:</strong>{" "}
            {Shop.average_ratings !== null ? Shop.average_ratings : "No ratings yet"}
          </div>
        </div>
        <div className="space-y-2">
          <DetailItem label="ID" value={Shop.shopID.toString()} />
          <DetailItem label="Shop Name" value={Shop.shop_name} />
          <DetailItem label="Shop Location" value={Shop.shop_location} />
          <DetailItem label="Owner Name" value={Shop.shop_owner_name} />
          <DetailItem label="Total Sales" value={`Rs. ${Shop.total_sales || 0}`} />
          <DetailItem label="Total Purchases" value={`Rs. ${Shop.total_purchases || 0}`} />
          <div className="flex justify-left gap-3 text-gray-700">
            <span className="font-semibold">Product Lists:</span>
            <span>{Shop.product_names}</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-full bg-blue-500 text-white px-4 py-2 rounded mt-6 transition duration-200 hover:bg-blue-600"
        >
          Close
        </button>
      </div>
    </div>
  );
};

const DetailItem: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  return (
    <div className="flex justify-left gap-2 text-gray-700">
      <span className="font-semibold">{label}:</span>
      <span>{value}</span>
    </div>
  );
};

export default ViewShop;