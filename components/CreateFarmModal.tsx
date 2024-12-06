import React, {
  useState,
  ChangeEvent,
  FormEvent,
  useRef,
  useEffect,
} from "react";
import ReactDOM from "react-dom";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import { FaLocationDot } from "react-icons/fa6";
import Image from "next/image";

interface CreateFarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateFarm: (
    name: string,
    location: string,
    image: File | null,
    e: FormEvent
  ) => void;
}
const defaultLocation = { lat: 31.5497, lng: 74.3436 };

const CreateFarmModal: React.FC<CreateFarmModalProps> = ({
  isOpen,
  onClose,
  onCreateFarm,
}) => {
  const [farmName, setFarmName] = useState("");
  const [farmLocation, setFarmLocation] = useState("");
  const [farmImage, setFarmImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    farmName?: string;
    farmLocation?: string;
    farmImage?: string;
  }>({});
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [autocomplete, setAutocomplete] =
    useState<google.maps.places.Autocomplete | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [locationDetails, setLocationDetails] = useState<string | null>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: `${process.env.NEXT_PUBLIC_MAPS_API_KEY}`,
    libraries: ["drawing", "places", "geometry"],
  });

  useEffect(() => {
    if (isLoaded && inputRef.current) {
      const autocompleteInstance = new google.maps.places.Autocomplete(inputRef.current, {
        types: ["geocode"],
        componentRestrictions: { country: "pk" },
      });
  
      autocompleteInstance.addListener("place_changed", () => {
        const place = autocompleteInstance.getPlace();
        if (place.geometry) {
          const newLocation = {
            lat: place.geometry.location!.lat(),
            lng: place.geometry.location!.lng(),
          };
          setLocation(newLocation);
          // setShopLocation(place.formatted_address || "");
          map?.setCenter(newLocation);
        }
      });
  
      setAutocomplete(autocompleteInstance);
    }
  }, [isLoaded, map]);
  

  useEffect(() => {
    if (location) {
      fetchLocationDetails(location.lat, location.lng);
    }
  }, [location]);

  const handleMapLoad = (map: google.maps.Map) => {
    setMap(map);
    getCurrentLocation();
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newLocation = { lat: latitude, lng: longitude };
          setLocation(newLocation);
          map?.setCenter(newLocation);
          fetchLocationDetails(latitude, longitude);
        },
        () => {
          setLocation(defaultLocation);
          map?.setCenter(defaultLocation);
          fetchLocationDetails(defaultLocation.lat, defaultLocation.lng);
        },
        { timeout: 10000 }
      );
    }
  };
  const fetchLocationDetails = async (lat: number, lng: number) => {
    try {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (results && status === "OK" && results[0]) {
          setLocationDetails(results[0].formatted_address); // Set detailed address
          setFarmLocation(results[0].formatted_address); // Update the farmLocation state
        } else {
          console.error(
            "Geocode was not successful for the following reason:",
            status
          );
          setLocationDetails("Unable to retrieve location details.");
          setFarmLocation(""); // Clear the farm location in case of error
        }
      });
    } catch (error) {
      console.error("Failed to fetch location details:", error);
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          farmImage: "Image must be less than 5MB.",
        }));
        return;
      }
      setFarmImage(file);
      setErrors((prevErrors) => ({ ...prevErrors, farmImage: "" }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setFarmImage(null);
      setImagePreview(null);
      
    }
  };

  const handleFarmNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFarmName(value);
    setErrors((prevErrors) => ({ ...prevErrors, farmName: "" })); 
  };
  

  const validateForm = (): boolean => {
    let valid = true;
    const newErrors: {
      farmName?: string;
      farmLocation?: string;
    } = {};

    if (!farmName) {
      newErrors.farmName = "Farm name is required.";
      valid = false;
    }

    if (!farmLocation) {
      newErrors.farmLocation = "Farm location is required.";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const resetForm = () => {
    setFarmName("");
    setFarmLocation("");
    setFarmImage(null);
    setImagePreview(null);
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setLoading(true); // Start loading
      try {
        await onCreateFarm(farmName, farmLocation, farmImage, e);
        setLoading(false); // Stop loading on success
        resetForm();
        onClose();
      } catch (error) {
        console.error("Failed to create farm:", error);
        setLoading(false); // Stop loading on error
        resetForm();
      }
    }
  };

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <>
      <div
        className="fixed inset-0 bg-gray-800 bg-opacity-75 z-40 w-auto"
        onClick={handleClose}
      />
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6 relative">
          <button
            className="absolute top-2 right-2 text-gray-600 text-2xl"
            onClick={handleClose}
          >
            &times;
          </button>
          <h2 className="text-2xl font-bold text-center mb-4">
            Create New Farm
          </h2>
          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <div className="mb-4">
              <label
                htmlFor="name"
                className="block text-md font-medium text-gray-700"
              >
                Farm Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                className="mt-1 block w-full border border-gray-300 rounded-md bg-gray-50 focus:bg-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition duration-150 ease-in-out p-2"
                value={farmName}
                onChange={handleFarmNameChange}
                maxLength={40}
                minLength={5}
              />
              {errors.farmName && (
                <p className="text-red-500 text-xs">{errors.farmName}</p>
              )}
            </div>
            <label
              htmlFor="location"
              className="block text-md font-medium text-gray-700"
            >
              Location
            </label>
            <div className="mb-4 flex gap-1 w-full">
              <button
                type="button"
                onClick={getCurrentLocation}
                className="text-blue-600 text-lg rounded-full hover:text-blue-800 transition-all"
              >
                <FaLocationDot />
              </button>
              <input
                ref={inputRef}
                id="location"
                name="location"
                type="text"
                className="flex-grow mt-1 block border border-gray-300 rounded-md bg-gray-50 focus:bg-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition duration-150 ease-in-out p-2"
                value={farmLocation || locationDetails || ""}
                onChange={(e) => {
                  const value = e.target.value;
                  setFarmLocation(value);
                  if (value === "") {
                    setLocationDetails(null); // Clear location details if input is empty
                  }
                }}
                maxLength={100}
                minLength={5}
              />
              {errors.farmLocation && (
                <p className="text-red-500 text-xs">{errors.farmLocation}</p>
              )}
            </div>

            {isLoaded && (
              <GoogleMap
                mapContainerClassName="w-full h-[200px] rounded-[15px] shadow-lg mb-5"
                center={location || defaultLocation}
                zoom={12}
                onLoad={handleMapLoad}
              >
                {location && (
                  <Marker position={{ lat: location.lat, lng: location.lng }} />
                )}
              </GoogleMap>
            )}
            <div className="mb-4">
              <label
                htmlFor="image"
                className="block text-md font-medium text-gray-700"
              >
                Farm Image
              </label>
              <input
                id="image"
                name="image"
                type="file"
                accept="image/*"
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                onChange={handleImageChange}
              />
              {errors.farmImage && (
                <p className="text-red-500 text-xs">{errors.farmImage}</p>
              )}
              {imagePreview && (
                <div className="mt-4">
                  <Image
                    src={imagePreview}
                    alt="Image Preview"
                    width={100}
                    height={100}
                    className="rounded-md"
                  />
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={loading} // Disable button when loading
              className={`inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                loading ? "cursor-not-allowed opacity-50" : ""
              }`}
            >
              {loading ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin h-5 w-5 mr-2 text-white"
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
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    ></path>
                  </svg>
                  Loading...
                </span>
              ) : (
                "Create Farm"
              )}
            </button>
          </form>
        </div>
      </div>
    </>,
    document.body
  );
};

export default CreateFarmModal;