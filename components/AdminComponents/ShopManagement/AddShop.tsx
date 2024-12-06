import React, { useState, useEffect, useMemo, useCallback, FormEvent, ChangeEvent, useRef } from 'react';
import { Shop } from '../../../types/types';
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css'; // Import the CSS for react-toastify
import { GoogleMap, LoadScript, Marker, Autocomplete } from '@react-google-maps/api';
import { FaLocationDot } from "react-icons/fa6";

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
  const [loading, setLoading] = useState<boolean>(false);
  const [shopOwnerOptions, setShopOwnerOptions] = useState<{ id: number; name: string }[]>([]);
  const [selectedShopOwnerId, setSelectedShopOwnerId] = useState<number | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);


  useEffect(() => {
    const loadScript = (url: string) => {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url;
        script.async = true;
        script.onload = () => resolve(true);
        script.onerror = () => reject(new Error('Failed to load script'));
        document.body.appendChild(script);
      });
    };

    loadScript(`https://maps.googleapis.com/maps/api/js?key=AIzaSyAt-VNMbVX5LvWFNBvYAEfmErFEk729-jE&libraries=places`)
    .then(() => {
      setIsMapLoaded(true);
    })
    .catch(error => {
      console.error(error);
      toast.dismiss();
      toast.error("Failed to load Google Maps API");
    });
}, []);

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

      // Check if place_location exists and set latitude and longitude
      if (editingShop.shop_location) {
        const [lat, lng] = editingShop.shop_location.split(',').map(coord => parseFloat(coord.trim()));
        if (!isNaN(lat) && !isNaN(lng)) {
          setLocation({ lat, lng });
        } else {
          console.error("Invalid coordinates in place_location.");
        }
      } else {
        // Default to a specific location or handle the case where place_location is not provided
        setLocation({ lat: 0, lng: 0 }); // Or any default location
      }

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

    setErrors(newErrors);
    return isValid;
  };


  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null); // Create a ref for the autocomplete instance

  const onLoad = (autocomplete: google.maps.places.Autocomplete) => {
    autocompleteRef.current = autocomplete; // Store the instance in the ref
    autocomplete.setFields(['place_id', 'geometry', 'formatted_address']); // Set the fields to retrieve
  };
  
  const onPlaceChanged = () => {
    const place = autocompleteRef.current?.getPlace(); // Access the instance from the ref
    if (place && place.geometry) {
      const newLocation = {
        lat: place.geometry.location!.lat(),
        lng: place.geometry.location!.lng(),
      };
      setLocation(newLocation);
      setShop((prevShop) => ({
        ...prevShop,
        shop_location: place.formatted_address || '', // Update shop location
      }));
    } else {
      console.warn("Place geometry or location is not defined.");
    }
  };
  
  
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        const newLocation = { lat: latitude, lng: longitude };
        setLocation(newLocation);
  
        
        const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${process.env.NEXT_PUBLIC_MAPS_API_KEY}`;
  
        fetch(geocodeUrl)
          .then((response) => response.json())
          .then((data) => {
            if (data.results && data.results.length > 0) {
              const address = data.results[0].formatted_address; 
              setShop({ ...Shop, shop_location: address }); 
            } else {
              console.error("No address found for this location.");
            }
          })
          .catch((error) => {
            console.error("Error fetching address:", error);
          });
      });
    } else {
      console.error("Geolocation is not supported by this browser.");
    }
  };

  const addOrUpdateShopRecord = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateForm() ) {
      setLoading(true);
      const formData = new FormData();
  
      // Add form fields to FormData
      formData.append("shop_location", Shop.shop_location.toString());
      formData.append("shop_name", Shop.shop_name);
  
      if (selectedShopOwnerId && !editingShop) {
        formData.append("shopOwner", selectedShopOwnerId.toString());
        Shop.shopOwner = selectedShopOwnerId;
      }
  
      // Handle image field conditionally
      if (imageFile) {
        formData.append("shop_image", imageFile);
      } else if (editingShop?.shop_image_url) {
        formData.append("shop_image_url", editingShop.shop_image_url); // Retain the existing image if editing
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
            toast.dismiss();
            toast.success("Shop data is updated");
            editShop(data);
          } else {
            toast.dismiss();
            toast.success("Shop data is added");
            addShop(data);
          }
  
            setIsModalOpen(false);
            setShop(initialShopState);
            setImageFile(null);
            setImagePreview(null);
            setErrors({});
            setLoading(false);
  
        } else {
          const errorText = await response.text();
          console.error("Error Response:", errorText); // Log the server error
          toast.dismiss();
          toast.error("Error submitting data: " + errorText);
          setIsModalOpen(false);
          setShop(initialShopState);
          setImageFile(null);
          setImagePreview(null);
          setErrors({});
          setLoading(false);
        }
      } catch (error) {
        console.error("Server Error:", error); // Log any network/server issues
        toast.dismiss();
        toast.error("Server error occurred.");
        setIsModalOpen(false);
        setShop(initialShopState);
        setImageFile(null);
        setImagePreview(null);
        setErrors({});
        setLoading(false);
      } finally {
        setIsModalOpen(false);
        setShop(initialShopState);
        setImageFile(null);
        setImagePreview(null);
        setErrors({});
        setLoading(false);
      }
    } else {
      setLoading(false);
      toast.dismiss();
          toast.error("Error submitting data. Please enter correct information.");
          setIsModalOpen(false);
          setShop(initialShopState);
          setImageFile(null);
          setImagePreview(null);
          setErrors({});
          setLoading(false);
    }
  };
  

  const clearError = (field: string) => {
    setErrors(prevErrors => ({
      ...prevErrors,
      [field]: ''
    }));
  };

  if (!isModalOpen) return null;
  if (!isMapLoaded) return <div>Loading Google Maps...</div>;

  return (
    <>
  
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
        <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
        <span
        className="absolute top-2 right-2 cursor-pointer text-gray-600 text-2xl"
        onClick={() => {
          setIsModalOpen(false)
          setErrors({});
        }}
      >
        &times;
      </span>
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
              <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={getCurrentLocation}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FaLocationDot />
                    </button>
              <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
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
                </Autocomplete>
                </div>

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
                className=" px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 mr-2"
              >
                Cancel
              </button>
              <button
  type="submit"
  className={`px-4 py-2 flex items-center justify-center gap-2 bg-blue-500 text-white rounded hover:bg-blue-600 ${
    loading ? 'opacity-50 cursor-not-allowed' : ''
  }`}
  disabled={loading}
>
  {loading ? (
    <>
      <svg
        className="animate-spin h-5 w-5 text-white"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v4a4 4 0 100 8V4z"
        ></path>
      </svg>
      <span>{editingShop ? 'Updating Shop' : 'Adding Shop'}</span>
    </>
  ) : (
    <span>{editingShop ? 'Update Shop' : 'Add Shop'}</span>
  )}
</button>



            </div>
          </form>
        </div>
      </div>
       <Toaster position="top-center" /> 
      
    </>
  );
};

export default AddShop;
