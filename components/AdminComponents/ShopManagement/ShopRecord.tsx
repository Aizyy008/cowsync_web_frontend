"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "../../AdminSidebar";
import Header from "../../Header";
import DynamicGrid from "../../../components/DynamicTable";
import ViewShop from "./../ShopManagement/ViewShop";
import { Shop } from "../../../types/types";
import CustomButton from "../../CustomButtons";
import { FaEye, FaTrash, FaEdit, FaPlus } from "react-icons/fa";
import noImage from "../../../assets/no-shop.png";
import AdminSidebar from "../../AdminSidebar";
import { toast, Toaster } from 'react-hot-toast';
import AddShop from "./AddShop";
import Swal from "sweetalert2";


const ShopRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [shops, setShops] = useState<Shop[]>([]);
  const [viewingShop, setViewingShop] = useState<Shop | null>(null);
  const [editingShop, setEditingShop] = useState<Shop | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchAllShops();
  }, []);

  const fetchAllShops = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-shop-records/`
      );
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
    const result = await Swal.fire({
      title: 'Are you sure to delete shop record?',
      text: 'You won’t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });
  
    if (result.isConfirmed) {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-shop-record/${shopID}/`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        toast.dismiss();
        toast.success("Shop record deleted successfully!");
        setTimeout(() => {
          window.location.reload();
          fetchAllShops();
        }, 3000); // Delay of 2 seconds
      } catch (e) {
        toast.dismiss();
        toast.error("Failed to delete shop record. Check your internet connection");
      }
     
    }
  };

  const handleViewShop = async (shopID: number) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-shop-record/${shopID}/`
      );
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

   // Function to handle editing a shop record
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
      toast.dismiss();
      toast.error("Server error: Failed to fetch shop record");
      console.error("Failed to fetch shop record:", e);
    }
  };

  // Function to save shop and refresh records
  const handleSaveShop = () => {
    setEditingShop(null);
    setIsAddModalOpen(true);
    fetchAllShops(); // Refresh the shop records after saving
  };

  // const handleAddShop = () => {
  //   setEditingShop(null);
  //   setIsAddModalOpen(true);
  // };

  const filteredShops = shops.filter((shop) => {
    const shopName = shop.shop_name?.toLowerCase() ?? "";
    return shopName.includes(searchTerm.toLowerCase());
  });

  const columnDefs = [
    {
      headerName: "Select",
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      headerName: "Image",
      field: "image",
      cellRenderer: (params: any) => {
        return (
          <img
            alt="no-img"
            src={
              params.data.shop_image_url != null
                ? params.data.shop_image_url
                : noImage.src
            }
            style={{
              width: "40px",
              height: "40px",
              objectFit: "cover",
              borderRadius: "50%",
            }}
          />
        );
      },
    },
    { headerName: "ID", field: "shopID" },
    { headerName: "Shop Name", field: "shop_name" },
    { headerName: "Shop Address", field: "shop_location" },
    { headerName: "Owner Name", field: "shop_owner_name" },
    { headerName: "Shop Products", field: "product_names" },
    { headerName: "Total Sales", field: "total_sales" },
    { headerName: "Total Purchases", field: "total_purchases" },

    {
      headerName: "Actions",
      field: "actions",
      cellRenderer: (params: any) => (
        <>
          <button
            onClick={() => handleViewShop(params.data.shopID)}
            className="text-blue-500 hover:text-blue-700 mr-2"
          >
            <FaEye />
          </button>
          <button onClick={() => handleEditShop(params.data.shopID)} className="text-yellow-500 hover:text-yellow-700 mr-2">
            <FaEdit />
          </button>
          <button
            onClick={() => deleteShop(params.data.shopID)}
            className="text-red-500 hover:text-red-700"
          >
            <FaTrash />
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <div className="sticky top-0 h-screen">
        <AdminSidebar />
      </div>
      <div className="flex flex-col w-full">
        <Header pageName="Shops Record" />

        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <DynamicGrid
            columnDefs={columnDefs}
            rowData={filteredShops}
            fetchRows={fetchAllShops}
            deleteRow={deleteShop}
            viewRow={handleViewShop}
            entityType="Shop" 
            heading="Shops Record"
            fileName="ShopsRecord"
            addButton={
              <button
                onClick={() => {
                  setIsAddModalOpen(true);
                  setEditingShop(null);
                }}
                className="bg-sky-800 hover:bg-sky-600 text-white text-xm p-1 rounded text-sm cursor-pointer liquid-button"
              >
                <FaPlus className="inline-block mr-1 p-1 rounded text-lg cursor-pointer" /> Add New Shop
              </button>
            }
          />
        </div>
        <AddShop
          isModalOpen={isAddModalOpen}
          setIsModalOpen={setIsAddModalOpen}
          addShop={handleSaveShop}
          editShop={handleSaveShop}
          editingShop={editingShop}
          setEditingShop={setEditingShop}
        />
        {isViewModalOpen && viewingShop && (
          <ViewShop
            Shop={viewingShop}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </div>
      <Toaster position="top-center"  />
    </div>
  );
};

export default ShopRecord;