import React, { useState, useEffect, useMemo, useCallback, FormEvent, ChangeEvent } from 'react';
import { Shop } from '../../../types/types';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // Import the CSS for react-toastify
import Image from 'next/image';

interface AddShopProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addShop: (Shop: Shop) => void;
  editShop: (Shop: Shop) => void;
  editingShop: Shop | null;
  setEditingShop: React.Dispatch<React.SetStateAction<Shop | null>>;
}

const AddShop: React.FC<AddShopProps> = ({
  isModalOpen,
  setIsModalOpen,
  addShop,
  editShop,
  editingShop,
  setEditingShop
}) => {
  const initialShopState: Shop = useMemo(() => ({
  shopID: 0,
  average_ratings: 0,
  total_sales: 0,
  total_purchases: 0,
  shop_owner_name: "",
  product_names: "",
  shop_name: "",
  shop_location: "",
  shop_status: "",
  shopOwner: 0, // Assuming this is the ID of the shop owner
  shop_image: null,
  shop_image_url:"",
  }), []);

  const [Shop, setShop] = useState<Shop>(initialShopState);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [shopOwnerOptions, setShopOwnerOptions] = useState<{ id: number; name: string }[]>([]);
  const [selectedShopOwnerId, setSelectedShopOwnerId] = useState<number | null>(null);

  useEffect(() => {
    if (isModalOpen) {
      setErrors({});

      if (editingShop) {
        setImagePreview(editingShop.shop_image_url || null);
        setShop({
          ...editingShop,
          shopID: editingShop.shopID || 0,
          shopOwner: editingShop.shopOwner || 0,
        });
      } else {
        setShop(initialShopState);
        setImageFile(null);
        setImagePreview(null);
      }

      return () => {
        setShop(initialShopState);
        setErrors({});
      };
    }
  }, [editingShop, isModalOpen, initialShopState]);

  useEffect(() => {
    const fetchShopOwnerRecords = async () => {
      if (isModalOpen) {

        try {

          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-all-shopOwners/`);
          if (!response.ok) {

            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const data = await response.json();

          setShopOwnerOptions(data.map((shopOwner: any) => ({ id: shopOwner.id, name: shopOwner.full_name })));
        } catch (error) {
          console.error("Failed to fetch:", error);
        }
      }
    };

    fetchShopOwnerRecords();
  }, [isModalOpen]);


  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  }, []);

  const handleShopNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^[a-zA-Z\s][a-zA-Z0-9\s]*$/.test(value) && value.length <= 40) {
      setShop({ ...Shop, shop_name: value });
      setErrors((prevErrors) => ({ ...prevErrors, shop_name: '' }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, shop_name: 'Shop name can only contain alphabets and spaces (max 40 characters).' }));
    }
  };

  const handleShopLocationChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if ((value.length === 0 || /^[a-zA-Z][a-zA-Z0-9\s]*$/.test(value)) && value.length <= 250) {
      setShop({ ...Shop, shop_location: value });
      setErrors((prevErrors) => ({ ...prevErrors, shop_location: '' }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, shop_location: 'Location must start with an alphabet and can contain alphabets, numbers, and spaces (max 100 characters).' }));
    }
  };


  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    // Shop Owner Name Validation
    if (!selectedShopOwnerId && !editingShop) {
      newErrors.shopOwner = "ShopOwner selection is required.";
      isValid = false;
    }


   // Shop Name Validation
  if (!Shop.shop_name) {
    newErrors.shop_name = "Shop name is required.";
    isValid = false;
  } else if (!/^[a-zA-Z][a-zA-Z0-9\s]{0,39}$/.test(Shop.shop_name)) {
    newErrors.shop_name = 'Shop name must start with an alphabet and can only contain alphabets, numbers, and spaces (max 40 characters).';
    isValid = false;
  }
    // Shop Location Validation
  if (!Shop.shop_location) {
    newErrors.shop_location = "Shop location is required.";
    isValid = false;
  } else if (/^[^\w\s]+$/.test(Shop.shop_location)) {
    newErrors.shop_location = 'Location cannot consist only of special characters.';
    isValid = false;
  }

  // Image Validation
  if (!imageFile && !editingShop) {
    newErrors.shop_image = 'Image is required.';
    isValid = false;
  }

    setErrors(newErrors);
    return isValid;
  };

  const addOrUpdateShopRecord = async (e: FormEvent<HTMLFormElement>) => {

    e.preventDefault();
    if (validateForm() && !loading) { 
      setLoading(true); 
      const formData = new FormData();

      formData.append("shop_location", Shop.shop_location.toString());
      formData.append("shop_name", Shop.shop_name);

      if (selectedShopOwnerId && !editingShop) {
        formData.append("shopOwner", selectedShopOwnerId.toString()); // Use selected farm ID
        Shop.shopOwner = selectedShopOwnerId; // Update cow object with selected farm ID
      } else {
        console.error("Shop Owner ID not selected");
      }


      if (imageFile) {
        formData.append("shop_image", imageFile);
      }
      
      try {
      
        const url = editingShop
          ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-shop-record/${Shop.shopID}/`
          : `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-shop-record/`;
        const method = editingShop ? "PUT" : "POST";

        const response = await fetch(url, {
          method: method,
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          if (editingShop) {
            toast.success("Shop data is updated");
            editShop(data);

          } else {
            toast.success("Shop data is added");
            addShop(data);

          }
          // Delay closing the modal and resetting state
          setTimeout(() => {
            setIsModalOpen(false);
            setShop(initialShopState); // Reset state after delay
            setImageFile(null);
            setImagePreview(null);
            setErrors({});
            setLoading(false);
            window.location.reload();
          }, 3000); // Delay of 3 seconds


        } else {
          toast.error("Error submitting data");
          
        }
      } catch (error) {
        toast.error("Server error");
        
        
      }
    }
  };

  const clearError = (field: string) => {
    setErrors(prevErrors => ({
      ...prevErrors,
      [field]: ''
    }));
  };

  if (!isModalOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
        <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
          <h2 className="text-2xl font-bold  text-center mb-4">{editingShop ? 'Edit Shop Entry' : 'Add Shop Entry'}</h2>
          <form onSubmit={addOrUpdateShopRecord} className="space-y-4" encType="multipart/form-data">
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="farmerID">Shop Owner ID</label>
              <div className="select-container">
                <select
                  id="shopOwnerID"
                  name="shopOwnerID"
                  value={selectedShopOwnerId || ''}
                  onChange={(e) => setSelectedShopOwnerId(Number(e.target.value))}
                  className="w-full p-2 border rounded"
                  disabled={editingShop !== null}
                >
                  <option value="" disabled>Select Shop Owner</option>
                  {shopOwnerOptions.length > 0 ? (
                    shopOwnerOptions.map(shopOwner => (
                      <option key={shopOwner.id} value={shopOwner.id}>
                        {shopOwner.name} (ID: {shopOwner.id})
                      </option>
                    ))
                  ) : (
                    <option value="">No shop owners available</option>
                  )}
                </select>
              </div>
              {errors.farmer && <p className="text-red-500 text-xs mt-1">{errors.farmer}</p>}
            </div>
            
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="shop_name">Shop Name</label>
                <input
                  id="shop_name"
                  name="shop_name"
                  placeholder='e.g., f10 Milk Shop'
                  value={Shop.shop_name}
                  onChange={handleShopNameChange}
                  onFocus={() => clearError('shop_name')}
                  className="w-full p-2 border rounded"
                />

                {errors.shop_name && <p className="text-red-500 text-sm mt-1">{errors.shop_name}</p>}
              </div>
              <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="shop_location">Shop Location</label>
                <input
                  id="shop_location"
                  name="shop_location"
                  placeholder='e.g., Comsats'
                  value={Shop.shop_location }
                  onChange={
                    handleShopLocationChange
                  }
                  onFocus={() => clearError('shop_location')}
                  className="w-full p-2 border rounded"
                />

                {errors.shop_location && <p className="text-red-500 text-sm mt-1">{errors.shop_location}</p>}
              </div>
              <div className="col-span-2">
                <label className="block text-gray-700 font-bold mb-2" htmlFor="image">Shop Image</label>
                <input
                  type="file"
                  id="image"
                  name="image"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full p-2 border rounded"
                />
                {errors.image && <p className="text-red-500 text-sm mt-1">{errors.image}</p>}
                {imagePreview && (
                  <div className="mt-2">
                   <img
                      src={imagePreview}
                      alt="Shop"
                      className="w-32 h-32 object-cover rounded"
                      style={{ maxWidth: '100%', height: 'auto' }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end mt-4">
          
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false)
                  setErrors({});
                }}
                className=" px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
          type="submit"
          className={`ml-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          disabled={loading} 
        >
                {editingShop ? 'Update Shop' : 'Add Shop'}
              </button>
            </div>
          </form>
        </div>
      </div>
      {/* <ToastContainer position="top-center" autoClose={2000} /> */}
    </>
  );
};

export default AddShop;
