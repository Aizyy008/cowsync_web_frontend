import React, { useState, useEffect, useMemo, useRef, FormEvent, ChangeEvent } from 'react';
import { Farm } from '../../../types/types';
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css'; 
import Image from 'next/image';
import { GoogleMap, LoadScript, Marker, Autocomplete } from '@react-google-maps/api';
import { FaLocationDot } from "react-icons/fa6";

interface AddFarmModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addFarm: (Farm: Farm) => void;
  editFarm: (Farm: Farm) => void;
  editingFarm: Farm | null;
  setEditingFarm: React.Dispatch<React.SetStateAction<Farm | null>>;
}

const AddFarmModal: React.FC<AddFarmModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addFarm,
  editFarm,
  editingFarm,
  setEditingFarm
}) => {
  const initialFarmState: Farm = useMemo(() => ({
    farmID: 0,
    farmer_name: '',
    farm_name: '',
    farm_location: '',
    total_cows: 0,
    farm_image: null,
    total_milk_production: 0,
    farm_image_url: '',
    farmer: 0
  }), []);

  const [Farm, setFarm] = useState<Farm>(initialFarmState);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [farmerOptions, setFarmerOptions] = useState<{ id: number; full_name: string }[]>([]);
  const [selectedFarmerId, setSelectedFarmerId] = useState<number | null>(null);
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

    loadScript(`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_MAPS_API_KEY}&libraries=places`)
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

      if (editingFarm) {
        // Set the image preview if it exists
        setImagePreview(editingFarm.farm_image_url || null);
        setFarm({
          ...editingFarm,
          total_cows: editingFarm.total_cows || 0,
          total_milk_production: editingFarm.total_milk_production || 0,
        });
        // Extract lat and lng from farm_location string if available
        if (editingFarm.farm_location) {
          const [lat, lng] = editingFarm.farm_location
            .split(',')
            .map((coord) => parseFloat(coord.trim()));
            if (!isNaN(lat) && !isNaN(lng)) {
              setLocation({ lat, lng });
            }
        else {
          console.error("Invalid coordinates in farm_location.");
        }
      }else {
          // Default to a specific location or handle the case where place_location is not provided
          setLocation({ lat: 0, lng: 0 }); // Or any default location
        }
      } else {
        // Reset to initial state when adding a new farm
        setFarm(initialFarmState);
        setImageFile(null);
        setImagePreview(null);
      }

      // Clean up on modal close or component unmount
      return () => {
        setFarm(initialFarmState);
        setErrors({});
      };
    }
  }, [editingFarm, isModalOpen, initialFarmState]);


  useEffect(() => {
    const fetchFarmerRecords = async () => {
      if (isModalOpen) {

        try {

          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-all-farmers/`);
          if (!response.ok) {

            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const data = await response.json();

          setFarmerOptions(data.map((farmer: any) => ({ id: farmer.id, full_name: farmer.full_name })));
        } catch (error) {
          console.error("Failed to fetch:", error);
        }
      }
    };

    fetchFarmerRecords();
  }, [isModalOpen]);

  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null); // Create a ref for the autocomplete instance

  const onLoad = (autocomplete: google.maps.places.Autocomplete) => {
    autocompleteRef.current = autocomplete; // Store the instance in the ref
    autocomplete.setFields(['place_id', 'geometry', 'formatted_address']); // Set the fields to retrieve
  };

  // Handle place change when user selects a location
  const onPlaceChanged = () => {
    if (autocompleteRef) {
      const place = autocompleteRef.current?.getPlace();
      if (place && place.geometry) {
        const newLocation = {
          lat: place.geometry.location!.lat(),
          lng: place.geometry.location!.lng(),
        };
        setLocation(newLocation);
        setFarm((prevFarm) => ({
          ...prevFarm,
          farm_location: place.formatted_address || '',
        }));
      }
      else {
        console.warn("Place geometry or location is not defined.");
      }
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
              setFarm({ ...Farm, farm_location: address }); 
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



  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    if (file) {
      if (file.size > 10 * 1024 * 1024) { // Check if image is more than 10MB
        setErrors((prevErrors) => ({ ...prevErrors, farm_image: 'Image must be less than 10MB.' }));
        return;
      }
      setImageFile(file);
      setErrors((prevErrors) => ({ ...prevErrors, farm_image: '' }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImageFile(null);
      setImagePreview(null);
      setErrors((prevErrors) => ({ ...prevErrors, farm_image: 'Image is required.' }));
    }
  };

  const handleFarmNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
  
    setFarm({ ...Farm, farm_name: value });
    
    if (value.length > 40) {
      setErrors((prevErrors) => ({ ...prevErrors, farm_name: 'Farm name must not exceed 40 characters.' }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, farm_name: '' }));
    }
  };
  

  const handleFarmLocationChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if ((value.length === 0 || /^[a-zA-Z][a-zA-Z0-9\s]*$/.test(value)) && value.length <= 250) {
      setFarm({ ...Farm, farm_location: value });
      setErrors((prevErrors) => ({ ...prevErrors, farm_location: '' }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, farm_location: 'Location must start with an alphabet and can contain alphabets, numbers, and spaces.' }));
    }
  };

  const validateForm = (): boolean => {
    let valid = true;
    const newErrors: { [key: string]: string } = {};

    // Farm Name Validation
    if (!selectedFarmerId && !editingFarm) {
      newErrors.farmer = "Farmer selection is required.";
      valid = false;
    }
    if (!Farm.farm_name) {
      newErrors.farm_name = 'Farm name is required.';
      valid = false;
    } else if (!/^[a-zA-Z][a-zA-Z0-9\s]{0,39}$/.test(Farm.farm_name)) {
      newErrors.farm_name = 'Farm name must start with an alphabet and can only contain alphabets, numbers, and spaces (max 40 characters).';
      valid = false;
    }

    // Farm Location Validation
    if (!Farm.farm_location) {
      newErrors.farm_location = 'Farm location is required.';
      valid = false;
    } else if (/^[^\w\s]+$/.test(Farm.farm_location)) {
      newErrors.farm_location = 'Location cannot consist only of special characters.';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const addOrUpdateFarmRecord = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (typeof window !== "undefined") {
      if (validateForm()) {
        setLoading(true);
        const formData = new FormData();

        formData.append("farm_name", Farm.farm_name);
        formData.append("farm_location", Farm.farm_location.toString());
        if (selectedFarmerId && !editingFarm) {
          formData.append("farmer", selectedFarmerId.toString()); // Use selected farm ID
          Farm.farmer = selectedFarmerId; // Update cow object with selected farm ID
        } else {
          console.error("Farm ID not selected");
        }
        if (imageFile) {
          formData.append("farm_image", imageFile);
        }
        // if (location) {
        //   formData.append("lat", location.lat.toString());
        //   formData.append("lng", location.lng.toString());
        // }


        const url = editingFarm
          ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-farm/${Farm.farmID}/`
          : `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-farm/`;

        const method = editingFarm ? "PUT" : "POST";

        try {
          const response = await fetch(url, {
            method: method,
            body: formData,
          });

          if (response.ok) {
            const data = await response.json();

            if (editingFarm) {
              toast.dismiss();
              toast.success("Farm data is updated");
              editFarm(data);

            } else {
              toast.dismiss();
              toast.success("Farm data is added");
              addFarm(data);

            }
           
              setIsModalOpen(false);
              setImageFile(null);
              setImagePreview(null);
              setErrors({});
              setLoading(false);
              


          } else {
            toast.dismiss();
            toast.error("Error submitting data");
            setIsModalOpen(false);
            setImageFile(null);
            setImagePreview(null);
            setErrors({});
            setLoading(false);
            
          }
        } catch (error) {
          toast.dismiss();
          toast.error("Server error");
          setIsModalOpen(false);
          setImageFile(null);
          setImagePreview(null);
          setErrors({});
          setLoading(false);
          
        }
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
          <h2 className="text-2xl font-bold text-center mb-4">{editingFarm ? 'Edit Farm Entry' : 'Add Farm Entry'}</h2>
          <form onSubmit={addOrUpdateFarmRecord} className="space-y-4" encType="multipart/form-data">
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="farmerID">Farmer ID</label>
                <div className="select-container">
                  <select
                    id="farmerID"
                    name="farmerID"
                    value={selectedFarmerId || ''}
                    onChange={(e) => setSelectedFarmerId(Number(e.target.value))}
                    className="w-full p-2 border rounded"
                    disabled={editingFarm !== null}
                  >
                    <option value="" disabled>Select Farmer</option>
                    {farmerOptions.length > 0 ? (
                      farmerOptions.map(farmer => (
                        <option key={farmer.id} value={farmer.id}>
                          {farmer.full_name} (ID: {farmer.id})
                        </option>
                      ))
                    ) : (
                      <option value="">No farmers available</option>
                    )}
                  </select>
                </div>
                {errors.farmer && <p className="text-red-500 text-xs mt-1">{errors.farmer}</p>}
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="farm_name">Farm name</label>
                <input
                  type="text"
                  id="farm_name"
                  name="farm_name"
                  placeholder='Tehseen Farm'
                  value={Farm.farm_name}
                  onChange={handleFarmNameChange}
                  onFocus={() => clearError('farm_name')}
                  className="w-full p-2 border rounded"
                />
                {errors.farm_name && <p className="text-red-500 text-sm mt-1">{errors.farm_name}</p>}
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="farm_location">Farm Location</label>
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
                      type="text"
                      id="farm_location"
                      name="farm_location"
                      placeholder='e.g., City'
                      value={Farm.farm_location}
                      onChange={handleFarmLocationChange}
                      onFocus={() => clearError('farm_location')}
                      className="w-full p-2 border rounded"
                    />
                  </Autocomplete>
                </div>

                {errors.farm_location && <p className="text-red-500 text-sm mt-1">{errors.farm_location}</p>}
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="farm_image">Farm Image</label>
                <input
                  type="file"
                  id="farm_image"
                  name="farm_image"
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="w-full p-2 border rounded"
                />
                {imagePreview && (
                  <div className="mt-2">
                    <Image src={imagePreview} alt="Farm preview" width={100} height={100} />
                  </div>
                )}
                {errors.farm_image && <p className="text-red-500 text-sm mt-1">{errors.farm_image}</p>}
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
      <span>{editingFarm ? 'Updating Farm' : 'Adding Farm'}</span>
    </>
  ) : (
    <span>{editingFarm ? 'Update Farm' : 'Add Farm'}</span>
  )}
</button>



            </div>
          </form>

        </div>
        <Toaster position="top-center"  /> 
      </div>
    </>
  );
};

export default AddFarmModal;