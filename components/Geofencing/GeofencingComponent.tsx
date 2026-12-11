"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  GoogleMap,
  Polygon,
  Marker,
  useJsApiLoader,
  InfoWindow,
  DrawingManager,
} from "@react-google-maps/api";
import { toast, Toaster } from 'react-hot-toast';
import { FaMapMarkerAlt } from "react-icons/fa";
import GeofenceList from "./GeofenceList";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Cow } from '@/types/types';
import noCowImage from "../../assets/no-cow-image.png";

const containerStyle = {
  width: "100%",
  height: "500px",
};

const center = {
  lat: 31.5204, // Default center (Lahore, Punjab)
  lng: 74.3587,
};

interface Geofence {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  area: number;
  length: string;
  created_at: string;
  updated_at: string;
  coordinates: google.maps.LatLngLiteral[];
}

const GeofencingMap: React.FC = () => {
  const [polygonPath, setPolygonPath] = useState<google.maps.LatLngLiteral[]>([]);
  const [searchResult, setSearchResult] = useState<google.maps.LatLngLiteral | null>(null);
  const [selectedGeofenceId, setSelectedGeofenceId] = useState<number | null>(null);
  const [mapRef, setMapRef] = useState<google.maps.Map | null>(null);
  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [newGeofenceMode, setNewGeofenceMode] = useState<boolean>(false);
  const [cancelMode, setCancelMode] = useState<boolean>(false);
  const polygonRef = useRef<google.maps.Polygon | null>(null);
  const listenerRef = useRef<google.maps.MapsEventListener[]>([]);
  const [address, setAddress] = useState<string | null>(null);
  const [autocompleteRef, setAutocompleteRef] = useState<google.maps.places.Autocomplete | null>(null);
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [geofenceArea, setGeofenceArea] = useState<string>("");
  const [geofenceLength, setGeofenceLength] = useState<string>("");
  const [selectedGeofence, setSelectedGeofence] = useState<Geofence | null>(null);
  const [geofenceCircle, setGeofenceCircle] = React.useState<google.maps.Circle | null>(null);
  const [isPolygonVisible, setIsPolygonVisible] = useState(true);
  const [cowLocation, setCowLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [geofence, setGeofence] = useState<Geofence[]>([]); // Geofence coordinates, updated to use Geofence type
  const [selectedCow, setSelectedCow] = useState<Cow | null>(null); // Allow null as initial state
  const [isCowLocationTracking, setIsCowLocationTracking] = useState(true);
  const [cows, setCows] = useState<Cow[]>([]);
  const [cowLocationError, setCowLocationError] = useState<string | null>(null);
  const [selectedCowForInfo, setSelectedCowForInfo] = useState<Cow | null>(null);
  const [isLocationFetched, setIsLocationFetched] = useState(false);
  const [isDrawingEnabled, setIsDrawingEnabled] = useState(false);
  const drawingManagerRef = useRef<google.maps.drawing.DrawingManager | null>(null);


  
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: `${process.env.NEXT_PUBLIC_MAPS_API_KEY}`,
    libraries: ["drawing", "places", "geometry"],
  });

  useEffect(() => {
    fetchCowRecords();
    fetchGeofences();
  }, [mapRef]);


const fetchCowRecords = async () => {
 
  if (typeof window !== 'undefined') {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-cows-record/${Number(localStorage.getItem("farm_id"))}/`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data && Array.isArray(data) && data.length > 0) {
        setCows(data);  // Set the fetched cow records to state
        setSelectedCow(data[0]);  // Assign the first cow object to selectedCow
    
      } else {
        setCows([]); // Set an empty array if no data is found
        setSelectedCow(null); // Set selectedCow to null if no cows are found
      }

    } catch (error) {
      toast.dismiss();
      toast.error("Server error: Failed to fetch cow records.");
      console.error("Failed to fetch:", error);
    }
  }
};

  


  const fetchGeofences = async () => {
    if (typeof window !== "undefined") {
      try {
        const farmID = localStorage.getItem("farm_id");
        if (!farmID) {
          toast.dismiss();
          toast.error("Farm ID not found");
          return;
        }
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-farm-all-geofences/${farmID}/`);
        if (!response.ok) {
          throw new Error('Failed to fetch geofences');
        }
        const data = await response.json();

        if (Array.isArray(data) && data.length > 0) {
          const geofence = data[0]; // Take only the first geofence
          setGeofences([{
            id: geofence.geofenceID,
            name: geofence.geofence_name,
            latitude: geofence.geofence_latitude,
            longitude: geofence.geofence_longitude,
            area: geofence.geofence_area,
            length: geofence.geofence_length,
            created_at: geofence.created_at,
            updated_at: geofence.updated_at,
            coordinates: geofence.coordinates || [],
          }]);
        
        } else {
          setGeofences([]);
        }
      } catch (error) {
        toast.dismiss();
        toast.error(`An error occurred while fetching geofences: ${error}`);
      }
    }
  };
  useEffect(() => {
    if (isLoaded && mapRef) {
      const input = document.getElementById("autocomplete-input") as HTMLInputElement;
      if (input) {
        const autocomplete = new google.maps.places.Autocomplete(input, {
          types: ['geocode'],
          componentRestrictions: { country: 'pk' },
        });

        setAutocompleteRef(autocomplete);
        autocomplete.addListener("place_changed", () => {
          const place = autocomplete.getPlace();
          if (place.geometry) {
            const newLocation = {
              lat: place.geometry.location?.lat() || center.lat,
              lng: place.geometry.location?.lng() || center.lng,
            };
            setSearchResult(newLocation);
            if (mapRef) {
              mapRef.setCenter(newLocation);
            }
          }
        });
      }
    }
  }, [isLoaded, mapRef]);


  useEffect(() => {
    if (isLoaded && mapRef) {
      initializeDrawingManager(mapRef);
    }
  }, [isLoaded, mapRef, isDrawingEnabled]);

  
  const handleAddNewGeofence = () => {
    if (geofences.length === 0) {
      setNewGeofenceMode(true);
      setPolygonPath([]);
      setSelectedGeofenceId(null);
      setCancelMode(true);
      setIsPolygonVisible(true);
      setIsCowLocationTracking(false);
      setIsDrawingEnabled(true); // Enable drawing mode
    } else {
      toast.dismiss();
      toast.error("You can only have one geofence. Please edit or delete the existing one.");
    }
  };
  
  const handleEdit = async () => {
    if (geofences.length > 0) {
      const geofence = geofences[0];
      setSelectedGeofenceId(geofence.id);
      setSelectedGeofence(geofence);
      setIsCowLocationTracking(false);
      setCancelMode(true);
      setIsDrawingEnabled(true); // Enable drawing mode

      if (mapRef) {
        mapRef.setCenter({
          lat: geofence.latitude,
          lng: geofence.longitude,
        });
        mapRef.setZoom(16);
      }

      setPolygonPath(geofence.coordinates);
      setNewGeofenceMode(true);

      if (geofence.coordinates && geofence.coordinates.length > 0) {
        const geofenceAddress = await fetchAddress(geofence.coordinates[0]);
        setAddress(geofenceAddress);
      }
    }
  };

  const handleViewGeofence = (id: number) => {
    const geofence = geofences.find((g) => g.id === id);
    if (geofence) {
      setSelectedGeofence(geofence); // Store the selected geofence

      if (mapRef) {
        mapRef.setCenter({
          lat: geofence.latitude,
          lng: geofence.longitude,
        });
        mapRef.setZoom(16);
      }


      if (geofence.coordinates && geofence.coordinates.length > 0) {
        setPolygonPath(geofence.coordinates);
      }
      // Drawing a circular geofence based on area or length (Circle)
      else if (geofence.area || geofence.length) {
        const radius = geofence.area
          ? Math.sqrt(geofence.area / Math.PI) * 1000 // Convert area (sq km) to radius in meters
          : Number(geofence.length) * 500;

        const circle = new google.maps.Circle({
          center: { lat: geofence.latitude, lng: geofence.longitude },
          radius: radius,
          map: mapRef,
          strokeColor: "#FF0000",
          strokeOpacity: 0.8,
          strokeWeight: 2,
          fillColor: "#FF0000",
          fillOpacity: 0.35,
        });

        // Store the circle if you need to reference or remove it later
        setGeofenceCircle(circle);
      }
    }
  };


  const fetchAddress = async (location: google.maps.LatLngLiteral) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${location.lat},${location.lng}&key=${process.env.NEXT_PUBLIC_MAPS_API_KEY}`
      );
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        setAddress(data.results[0].formatted_address);
        return data.results[0].formatted_address;
      } else {
        setAddress("Address not found");
      }
    } catch (error) {
      toast.dismiss();
      toast.error("An error occurred while fetching the address");
      setAddress("Error fetching address");
    }
  };

  const initializeDrawingManager = (map: google.maps.Map) => {
    if (isDrawingEnabled) {
      const drawingManager = new google.maps.drawing.DrawingManager({
        drawingMode: google.maps.drawing.OverlayType.POLYGON,
        drawingControl: true,
        drawingControlOptions: {
          position: google.maps.ControlPosition.TOP_CENTER,
          drawingModes: [google.maps.drawing.OverlayType.POLYGON],
        },
        polygonOptions: {
          editable: true,
          draggable: true,
          strokeColor: "#FF0000",
          fillColor: "#FF0000",
          fillOpacity: 0.3,
        },
      });
      drawingManager.setMap(map);
      drawingManagerRef.current = drawingManager;

      google.maps.event.addListener(drawingManager, "polygoncomplete", (polygon: google.maps.Polygon) => {
        const path = polygon.getPath().getArray().map((latLng) => ({
          lat: latLng.lat(),
          lng: latLng.lng(),
        }));
        
        setPolygonPath(path);
        setCancelMode(true);
      });
    } else if (drawingManagerRef.current) {
      drawingManagerRef.current.setMap(null);
      drawingManagerRef.current = null;
    }
  };
  useEffect(() => {
    console.log("Polygon path updated:", polygonPath);
  }, [polygonPath]);

  const onMapLoad = (map: google.maps.Map) => {
    setMapRef(map);
    initializeDrawingManager(map);
  };

  const handleSearch = async (query: string) => {
    try {
      const response = await fetch(`https://maps.googleapis.com/maps/api/place/textsearch/json?query=${query}&key=${process.env.NEXT_PUBLIC_MAPS_API_KEY}&region=pk`);
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        setSearchResult({ lat: location.lat, lng: location.lng });
        fetchAddress({ lat: location.lat, lng: location.lng });
        if (mapRef) {
          mapRef.setCenter({ lat: location.lat, lng: location.lng });
        }
      } else {
        toast.dismiss();
        toast.error("No results found.");
      }
    } catch (error) {
      toast.dismiss();
      toast.error("An error occurred while searching for the location");
    }
  };

  const handleLiveLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(location);
          fetchAddress(location);
          if (mapRef) {
            mapRef.setCenter(location);
            toast.dismiss();
            toast.success("Centered map to your location");
          }
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          fetchAddress({ lat, lng });
        },
        (error) => {
          toast.dismiss();
          toast.error("Error getting location: ${error.message}");
        }
      );
    } else {
      toast.dismiss();
      toast.error("Geolocation is not supported by this browser.");
    }
  };



  const handleCancel = () => {
    setPolygonPath([]);
    setCancelMode(false);
    setSelectedGeofenceId(null);
    setSelectedGeofence(null);
    setIsCowLocationTracking(true);
    setIsDrawingEnabled(false); // Disable drawing mode
  };

  const saveGeofenceToApi = async (geofence: {
    geofence_name: string;
    geofence_area: string;
    geofence_length: string;
    geofence_latitude: number;
    geofence_longitude: number;
  }) => {
    if (typeof window !== "undefined") {
      const farmID = localStorage.getItem("farm_id");
      try {
        console.log("Saving geofence:", JSON.stringify(geofence));
        console.log("Farm ID:", farmID);
  
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-geofence/${farmID}/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(geofence),
        });
  
        const responseBody = await response.text();
        console.log("Response status:", response.status);
        console.log("Response body:", responseBody);
  
        if (response.ok) {
          toast.dismiss();
          toast.success("Geofence saved successfully");
          setPolygonPath([]);
          setGeofenceArea("");
          setGeofenceLength("");
          setTimeout(() => {
            window.location.reload();
            fetchGeofences();
          }, 1000);
        } else {
          toast.dismiss();
          toast.error(`Failed to save geofence: ${responseBody}`);
        }
      } catch (error) {
        console.error("Detailed error saving geofence:", error);
        toast.dismiss();
        toast.error(`An error occurred while saving geofence: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  };

  const fetchCowLocation = useCallback(async (cow: Cow) => {
    if (!isCowLocationTracking) return;
  
    try {
      const url = `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-cow-location/${cow.cowID}/`;
      console.log("Fetching cow location from URL:", url);
  
      const response = await fetch(url);
  
      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }
  
      const data = await response.json();
  
      // Ensure we're using the correct keys for latitude and longitude
      const lat = data.latitude || data.lat;
      const lng = data.longitude || data.long;
  
      if (!lat || !lng) {
        throw new Error("Invalid location data");
      }
  
      setCowLocation({ lat, lng });
      setCowLocationError(null);
  
      // Show success message only once
      if (!isLocationFetched) {
        setIsLocationFetched(true);
        toast.dismiss();
        toast.success("Cow location fetched successfully");
      }
  
      // Check if cow is inside geofence when location is successfully fetched
      if (geofences.length > 0) {
        const inside = isInsideGeofence({ lat, lng }, geofences);
  
        if (inside) {
          toast.dismiss(); // Dismiss any previous toast
          toast.success("Cow is inside the geofence");
        } else {
          toast.dismiss(); // Dismiss any previous toast
          // Show an alert-style toast (not an error)
          toast.custom((t) => (
            <div
              style={{
                backgroundColor: '#FFD700', // Yellow for alert
                padding: '10px 15px',
                borderRadius: '5px',
                color: '#000',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>Cow is outside the geofence! Please check the cow&apos;s location.</span>
            </div>
          ));
        }
      } else {
        console.error("Geofence data is invalid or not available");
      }
  
      // Optionally center the map on cow location
      if (mapRef && isCowLocationTracking) {
        mapRef.panTo({ lat, lng });
      }
  
    } catch (error: unknown) {
      if (error instanceof Error) {
        setCowLocationError(error.message); // Error is of type Error
        toast.dismiss();
        toast.error(`Error fetching cow location: ${error.message}`);
      } else {
        // Handle unknown error types, e.g., network issues, non-Error objects
        setCowLocationError("Unknown error");
        toast.dismiss();
        toast.error("Error fetching cow location: Unknown error");
      }
    }
  }, [isCowLocationTracking, mapRef, isLocationFetched, geofence]);

  

 // Function to calculate distance between two latitude/longitude points using Haversine formula
// Function to calculate distance between two latitude/longitude points using Haversine formula
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in kilometers
  return distance;
};

const isInsideGeofence = (location: { lat: any; lng: any; }, geofence: Geofence[]) => {
  const cowLat = location.lat;
  const cowLng = location.lng;

  const geofenceLat = geofence[0].latitude;
  const geofenceLng = geofence[0].longitude;

  // Set a maximum radius for the geofence (in kilometers)
  const geofenceRadius = 1; // 1 km, change as needed

  // Calculate distance between cow's location and geofence center
  const distance = calculateDistance(cowLat, cowLng, geofenceLat, geofenceLng);

  // Check if the cow is inside the geofence
  if (distance <= geofenceRadius) {
    return true; // Cow is inside the geofence
  } else {
    return false; // Cow is outside the geofence
  }
};

  useEffect(() => {
    // Ensure selectedCow is not null before fetching location
    if (selectedCow && isCowLocationTracking) {
      // Immediate first fetch
      fetchCowLocation(selectedCow);
      
      // Start periodic updates
      const interval = setInterval(() => {
        if (isCowLocationTracking && selectedCow) {
          fetchCowLocation(selectedCow);
        }
      }, 5000); // Every 5 seconds
      
      return () => clearInterval(interval); // Cleanup on unmount
    }
  }, [selectedCow, isCowLocationTracking, fetchCowLocation]);
  
  

  const handleSaveGeofence = async () => {
    console.log("Ploygon path length is: "+polygonPath.length);
    if (polygonPath.length > 0) {
      try {
        const geofenceAddress = await fetchAddress(polygonPath[0]);
  
        const path = polygonPath.map(coord => new google.maps.LatLng(coord.lat, coord.lng));
        const area = (google.maps.geometry.spherical.computeArea(path) / 1e6).toFixed(2);
        const length = (google.maps.geometry.spherical.computeLength(path) / 1e3).toFixed(2);
  
        const formattedGeofence = {
          geofence_name: geofenceAddress || "New Geofence",
          geofence_latitude: polygonPath[0].lat,
          geofence_longitude: polygonPath[0].lng,
          geofence_area: area,
          geofence_length: length,
          coordinates: polygonPath,
        };
  
        console.log("Geofence data:", JSON.stringify(formattedGeofence));
  
        setGeofenceLength(length);
        setGeofenceArea(area);
  
        if (geofences.length > 0) {
          await updateGeofenceApi(geofences[0].id, formattedGeofence);
        } else {
          await saveGeofenceToApi(formattedGeofence);
        }
        setIsPolygonVisible(true);
        setIsCowLocationTracking(true);
      } catch (error) {
        console.error("Error saving geofence:", error);
        toast.dismiss();
        toast.error(`Failed to save geofence: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    } else {
      toast.dismiss();
      toast.error("No geofence data to save");
    }
  };


  const handleDeleteGeofence = async () => {
    if (geofences.length > 0) {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-geofence/${geofences[0].id}/`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (response.ok) {
          toast.dismiss();
          toast.success("Geofence deleted successfully");
          setPolygonPath([]);
          setGeofenceArea("");
          setGeofenceLength("");
          setGeofences([]);
          window.location.reload();
        } else {
          toast.dismiss();
          toast.error("Failed to delete geofence");
        }
      } catch (error) {
        toast.dismiss();
        toast.error(`An error occurred while deleting geofence: ${error}`);
      }
    } else {
      toast.dismiss();
      toast.error("No geofence to delete");
    }
  };



  const updateGeofenceApi = async (id: number, geofence: {
    geofence_name: string;
    geofence_area: string;
    geofence_length: string;
    geofence_latitude: number;
    geofence_longitude: number;
  }) => {
    if (typeof window !== "undefined") {
      const farmID = localStorage.getItem("farm_id");
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-geofence/${id}/`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(geofence),
        });
        if (response.ok) {
          toast.dismiss();
          toast.success("Geofence updated successfully");
          setPolygonPath([]);
          setGeofenceArea("");
          setGeofenceLength("");
          setTimeout(() => {
            window.location.reload();
            fetchGeofences();
          }, 1000);
        } else {
          toast.dismiss();
          toast.error("Failed to update geofence");
        }
      } catch (error) {
        toast.dismiss();
        toast.error(`An error occurred while updating geofence: ${error}`);
        setPolygonPath([]);
        setGeofenceArea("");
        setGeofenceLength("");
      }
    }
  };


  return (
    <div className="bg-white font-sans leading-normal tracking-normal">
      <div className="flex flex-no-wrap">
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>
        <div className="flex flex-col w-full">
          <Header pageName='Geofences Map' />
          <div className="flex flex-col w-full p-4">
            <div className="search-bar">
              <input
                className="form-control border rounded-md p-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-full"
                id="autocomplete-input"
                type="text"
                placeholder="Search for a location"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch((e.target as HTMLInputElement).value);
                  }
                }}
              />
              {userLocation && address && (
                <div className="mt-2 text-gray-700">
                  <strong>Your Location:</strong> {address}
                </div>
              )}

              <div className="flex space-x-2 justify-center my-4">
                <button
                  className="btn btn-primary flex items-center space-x-2 px-4 py-2 rounded-lg shadow-md bg-blue-500 text-white hover:bg-blue-600 transition-all"
                  onClick={handleLiveLocation}
                >
                  <FaMapMarkerAlt />
                  <span>My Location</span>
                </button>

                <button
                  className="btn btn-success flex items-center space-x-2 px-4 py-2 rounded-lg shadow-md bg-green-500 text-white hover:bg-green-600 transition-all"
                  onClick={handleAddNewGeofence}
                >
                  Add New Geofence
                </button>
                <button
                  className="btn btn-warning flex items-center space-x-2 px-4 py-2 rounded-lg shadow-md bg-yellow-500 text-white hover:bg-yellow-600 transition-all"
                  onClick={handleSaveGeofence}
                >
                  {selectedGeofenceId ? 'Update Geofence' : 'Save Geofence'}
                </button>
                {cancelMode && (
                  <button
                    className="btn btn-danger flex items-center space-x-2 px-4 py-2 rounded-lg shadow-md bg-red-500 text-white hover:bg-red-600 transition-all"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
            <div className="map-wrapper mb-8">
              {loadError ? (
                <div>Error loading map</div>
              ) : !isLoaded ? (
                <div>Loading...</div>
              ) : (
                <GoogleMap
                  mapContainerStyle={containerStyle}
                  center={center}
                  zoom={15}
                  onLoad={onMapLoad}
                  options={{
                    streetViewControl: true,
                    mapTypeControl: true,
                    fullscreenControl: true,
                    zoomControl: true,
                  }}
                >
                  {userLocation && <Marker position={userLocation} />}
                  {polygonPath.length > 0 && (
                    <Polygon
                      paths={polygonPath}
                      options={{
                        fillColor: "#FF0000",
                        fillOpacity: 0.3,
                        strokeColor: "#FF0000",
                        strokeOpacity: 1.0,
                        strokeWeight: 2,
                      }}
                    />
                  )}
                  {/* Cow Marker with Debugging */}
                  {cowLocation && selectedCow && (
                   <Marker
                   position={{ 
                     lat: cowLocation.lat, 
                     lng: cowLocation.lng 
                   }}
                   icon={{
                     url: selectedCow.cow_image_url || noCowImage.src,
                     scaledSize: new google.maps.Size(50, 50),
                     origin: new google.maps.Point(0, 0),
                     anchor: new google.maps.Point(25, 25)
                   }}
                   title={`Cow ${selectedCow.cowID}`}
                   onClick={() => setSelectedCowForInfo(selectedCow)}
                 />
                  )}

                 {/* Cow Info Window */}
{/* Cow Info Window */}
{selectedCowForInfo && cowLocation && (
  <InfoWindow
    position={{
      lat: cowLocation.lat,
      lng: cowLocation.lng
    }}
    onCloseClick={() => setSelectedCowForInfo(null)}
  >
    <div className="p-3 bg-white rounded-lg shadow-lg w-64 max-w-xs space-y-2">
      <div className="flex items-center justify-start space-x-3">
        <img
          src={selectedCowForInfo.cow_image_url || noCowImage.src}
          alt="Cow"
          className="w-14 h-14 object-cover rounded-full border-2 border-blue-400 shadow-sm"
        />
        <div className="flex-1 text-sm text-gray-700">
          <h3 className="font-semibold text-blue-800">Cow ID: {selectedCowForInfo.cowID}</h3>
          <p className="text-xs text-gray-500">{selectedCowForInfo.breed}</p>
        </div>
      </div>

      <div className="flex justify-between text-sm text-gray-600">
        <span>Age</span>
        <span className="font-medium text-gray-800">{selectedCowForInfo.age} years</span>
      </div>
      <div className="flex justify-between text-sm text-gray-600">
        <span>Weight</span>
        <span className="font-medium text-gray-800">{selectedCowForInfo.weight} kg</span>
      </div>
      <div className="flex justify-between text-sm text-gray-600">
        <span>Location</span>
        <span className="font-medium text-gray-800">
          Lat: {cowLocation.lat}, Long: {cowLocation.lng}
        </span>
      </div>
    </div>
  </InfoWindow>
)}



                </GoogleMap>
              )}
            </div>
            <GeofenceList
              geofences={geofences}
              onEdit={() => handleEdit()}
              onDelete={handleDeleteGeofence}
              onViewGeofence={() => handleViewGeofence(geofences[0]?.id)}
            />
          </div>
        </div>
      </div>
      <Toaster position="top-center" />
    </div>
  );
};

export default GeofencingMap;