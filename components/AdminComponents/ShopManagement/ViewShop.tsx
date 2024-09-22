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
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl text-center mb-4">Shop Details</h2>
        <div className="flex flex-col items-center mb-4">
          <img
            src={
              Shop.shop_image_url != null ? Shop.shop_image_url : noImage.src
            }
            alt={Shop.shop_name}
            className="w-16 h-16 object-cover rounded-full"
          />
          <div className="text-sm text-gray-600 mt-2">
            <strong>Ratings:</strong>{" "}
            {Shop.average_ratings !== null ? Shop.average_ratings : 0}
          </div>
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {Shop.shopID}
        </div>
        <div className="mb-4">
          <strong>Shop Name:</strong> {Shop.shop_name}
        </div>
        <div className="mb-4">
          <strong>Shop Location:</strong> {Shop.shop_location}
        </div>
        <div className="mb-4">
          <strong>Owner Name:</strong> {Shop.shop_owner_name}
        </div>
        <div className="mb-4">
          <strong>Total Sales:</strong> Rs.{" "}
          {Shop.total_sales ? Shop.total_sales : 0}
        </div>
        <div className="mb-4">
          <strong>Total Purchases:</strong> Rs.{" "}
          {Shop.total_purchases ? Shop.total_purchases : 0}
        </div>
        <div className="mb-4">
          <strong>Product Lists:</strong> {Shop.product_names}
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

export default ViewShop;
