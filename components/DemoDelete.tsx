/* eslint-disable react-hooks/exhaustive-deps */
"use client";
import React, { useState, useRef, useEffect } from "react";
import {
  GoogleMap,
  Marker,
  useJsApiLoader,
  InfoWindow,
} from "@react-google-maps/api";
import { FaLocationDot } from "react-icons/fa6";

const containerStyle = {
  width: "100%",
  height: "400px",
  borderRadius: "15px",
  boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
  marginBottom: "20px",
};

const defaultLocation = { lat: 31.5497, lng: 74.3436 }; // Default to Lahore, Pakistan

const MapWithVets: React.FC = () => {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [locationDetails, setLocationDetails] = useState<string | null>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: "AIzaSyCTe2mRS9kE_xsZSuNp79zOUAw2PvutQuE",
    libraries: ["places"],
  });

  useEffect(() => {
    if (isLoaded && inputRef.current) {
      autocompleteRef.current = new google.maps.places.Autocomplete(
        inputRef.current,
        {
          types: ["geocode"],
          componentRestrictions: { country: "pk" },
        }
      );

      autocompleteRef.current.addListener("place_changed", handlePlaceSelect);
    }
  }, [isLoaded]);

  useEffect(() => {
    if (location) {
      fetchLocationDetails(location.lat, location.lng);
    }
  }, [location]);

  const handlePlaceSelect = () => {
    const place = autocompleteRef.current?.getPlace();
    if (place?.geometry) {
      const newLocation = {
        lat: place.geometry.location?.lat() || defaultLocation.lat,
        lng: place.geometry.location?.lng() || defaultLocation.lng,
      };
      setLocation(newLocation);
      map?.setCenter(newLocation);
    }
  };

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
        },
        (error) => {
          console.error("Error fetching current location:", error);
          setLocation(defaultLocation); // Fallback to default location
          map?.setCenter(defaultLocation); // Center the map to default location
        },
        { timeout: 10000 } // Timeout for geolocation request
      );
    } else {
      console.error("Geolocation is not supported by this browser.");
      setLocation(defaultLocation); // Fallback to default location
      map?.setCenter(defaultLocation); // Center the map to default location
    }
  };

  const fetchLocationDetails = async (lat: number, lng: number) => {
    try {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (results && status === "OK" && results[0]) {
          setLocationDetails(results[0].formatted_address);
        } else {
          console.error(
            "Geocode was not successful for the following reason:",
            status
          );
          setLocationDetails("Unable to retrieve location details.");
        }
      });
    } catch (error) {
      console.error("Failed to fetch location details:", error);
    }
  };

  return (
    <div className="flex flex-col w-full p-4">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={getCurrentLocation}
          className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-800 transition-all"
        >
          <FaLocationDot />
        </button>
        <input
          ref={inputRef}
          type="text"
          placeholder="Enter a location"
          className="w-full p-3 rounded-3xl shadow-md border-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {locationDetails && (
        <div className="mb-4 text-gray-700 font-semibold flex items-center">
          <FaLocationDot />
          Current Location: {locationDetails}
        </div>
      )}

      {isLoaded && (
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={location || defaultLocation}
          zoom={12}
          onLoad={handleMapLoad}
        >
          {location && (
            <Marker position={{ lat: location.lat, lng: location.lng }} />
          )}
        </GoogleMap>
      )}
    </div>
  );
};

export default MapWithVets;
