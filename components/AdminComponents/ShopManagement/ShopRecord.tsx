'use client';
import React, { useState, useEffect } from 'react';
import Sidebar from '../../AdminSidebar';
import Header from '../../Header';
import DynamicGrid from '../../../components/DynamicTable';
import ViewShop from './../ShopManagement/ViewShop';
import { Shop } from '../../../types/types';
import CustomButton from '../../CustomButtons';
import { FaEye, FaTrash, FaEdit, FaPlus } from 'react-icons/fa';
import noImage from "../../../assets/no-image.png";

const ShopRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [shops, setShops] = useState<Shop[]>([]);
  const [viewingShop, setViewingShop] = useState<Shop | null>(null);
  const [editingShop, setEditingShop] = useState<Shop | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAllShops();
  }, []);

  const fetchAllShops = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-shop-records/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setShops(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  };

  const deleteShop = async (shopID: number) => {
    if (window.confirm('Are you sure you want to delete this shop record?')) {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-shop-record/${shopID}/`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        fetchAllShops(); // Refresh records after deletion
      } catch (e) {
        console.error("Failed to delete shop record:", e);
      }
    }
  };

  const handleViewShop = async (shopID: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-shop-record/${shopID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setViewingShop(data);
      setIsViewModalOpen(true);
    } catch (e) {
      console.error("Failed to fetch shop record:", e);
    }
  };

  const handleEditShop = async (shopID: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-shop-record/${shopID}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setEditingShop(data);
      setIsAddModalOpen(true);
    } catch (e) {
      console.error("Failed to fetch shop record:", e);
    }
  };

  const handleAddShop = () => {
    setEditingShop(null);
    setIsAddModalOpen(true);
  };

  const handleSaveShop = () => {
    fetchAllShops(); // Refresh the shop records after saving
  };

  const handleImportCsv = (data: Shop[]) => {
    setShops(data);
  };

  

  const filteredShops = shops.filter((shop) => {
    const shopName = shop.shop_name?.toLowerCase() ?? '';
    return shopName.includes(searchTerm.toLowerCase())
  });

  const columnDefs = [
    { headerName: 'Select', checkboxSelection: true, headerCheckboxSelection: true },
    {
      headerName: 'Image',
      field: 'image',
      cellRenderer: (params: any) => {
        const imageUrl = typeof params.data.image === 'string'
          ? params.data.image
          : params.data.image
          ? params.data.image
          : '/path/to/default-image.png';

        return (
          <img src={(process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL ||"")+params.data.image as string || null || noImage.src} alt="shop" style={{ width: '100px', height: 'auto' }} />
        );
      },
    },
    { headerName: 'ID', field: 'shopID' },
    { headerName: 'Shop Name', field: 'shop_name' },
    { headerName: 'Shop Address', field: 'shop_location' },
    { headerName: 'Owner Name', field: 'shop_owner_name' },
    { headerName: 'Shop Products', field: 'product_names' },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: (params: any) => (
        <>
          <button onClick={() => handleViewShop(params.data.shopID)} className="text-blue-500 hover:text-blue-700 mr-2">
            <FaEye />
          </button>
          <button onClick={() => deleteShop(params.data.shopID)} className="text-red-500 hover:text-red-700">
            <FaTrash />
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <Sidebar />
      <div className="flex flex-col w-full">
        <Header />
      
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <DynamicGrid
              columnDefs={columnDefs}
              rowData={filteredShops}
              fetchRows={fetchAllShops}
              deleteRow={deleteShop}
              viewRow={handleViewShop}
              onImportCsv={handleImportCsv}
              heading="Shop Records"
          />
        </div>
        {isViewModalOpen && viewingShop && (
          <ViewShop
            Shop={viewingShop}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
       
      </div>
    </div>
  );
};

export default ShopRecord;
