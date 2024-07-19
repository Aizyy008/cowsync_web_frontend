import React from 'react';
import { Shop } from '../../../types/types';

interface ViewShopProps {
  Shop: Shop;
  onClose: () => void;
}

const ViewShop: React.FC<ViewShopProps> = ({ Shop, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl mb-4">Shop Details</h2>
        <div className="mb-4">
          <img src={Shop.image} alt={Shop.shopName} className="w-16 h-16 object-cover rounded-full mx-auto" />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {Shop.id}
        </div>
        <div className="mb-4">
          <strong>Shop Name:</strong> {Shop.shopName}
        </div>
        <div className="mb-4">
          <strong>Owner Name:</strong> {Shop.ownerName}
        </div>
        <div className="mb-4">
          <strong>Total Sales:</strong> {Shop.sales ? Shop.sales.toString() : ''}
        </div>
        <div className="mb-4">
          <strong>Product Lists:</strong> {Shop.products}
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
