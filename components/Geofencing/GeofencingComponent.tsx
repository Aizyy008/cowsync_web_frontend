"use client";
import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  GoogleMap,
  Polygon,
  Marker,
  useJsApiLoader,
  DrawingManager,
} from "@react-google-maps/api";
import { toast } from "react-toastify";
import { FaMapMarkerAlt } from "react-icons/fa";
import GeofenceList from "./GeofenceList";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { MdWindPower } from "react-icons/md";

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
  area: number;  // Area in your data
  length: string; // Length in your data
  created_at: string;
  updated_at: string;
  coordinates: google.maps.LatLngLiteral[]; // Use this for rendering on the map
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


  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: `${process.env.NEXT_PUBLIC_MAPS_API_KEY}`,
    libraries: ["drawing", "places", "geometry"],
  });

  useEffect(() => {

    fetchGeofences();
  }, [mapRef]);

  const fetchGeofences = async () => {
    if (typeof window !== "undefined") {
      try {
        const farmID = localStorage.getItem("farm_id");
        if (!farmID) {
          toast.error("Farm ID not found");
          return;
        }
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-farm-all-geofences/${farmID}/`);
        if (!response.ok) {
          throw new Error('Failed to fetch geofences');
        }
        const data = await response.json();

        if (Array.isArray(data)) {
          setGeofences(data.map((geofence: any) => ({
            id: geofence.geofenceID,
            name: geofence.geofence_name,
            latitude: geofence.geofence_latitude,  // Adjust according to your data
            longitude: geofence.geofence_longitude, // Adjust according to your data
            area: geofence.geofence_area, // Ensure this is the area in the required format
            length: geofence.geofence_length, // Ensure this is the length in the required format
            created_at: geofence.created_at,
            updated_at: geofence.updated_at,
            coordinates: [], // Populate with actual coordinates if available
          })));

        } else {
          console.error("Geofences data is not an array", data);
        }
      } catch (error) {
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
  const handleEdit = (id: number) => {
    const geofence = geofences.find(geofence => geofence.id === id);
    if (geofence) {
      setSelectedGeofenceId(id); // Set selectedGeofenceId for update
      setSelectedGeofence(geofence);
      if (mapRef) {
        mapRef.setCenter({
          lat: geofence.latitude,
          lng: geofence.longitude,
        });
        mapRef.setZoom(16); // Optional: Adjust zoom level
      }
      setPolygonPath(geofence.coordinates);
      setNewGeofenceMode(true); // Allow editing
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
        mapRef.setZoom(16); // Optional: Adjust zoom level to focus on geofence
      }

      // Drawing a polygon if geofence has coordinates (Polygon)
      if (geofence.coordinates && geofence.coordinates.length > 0) {
        setPolygonPath(geofence.coordinates); // Set the polygon coordinates (Array of lat/lng)
      }
      // Drawing a circular geofence based on area or length (Circle)
      else if (geofence.area || geofence.length) {
        const radius = geofence.area
          ? Math.sqrt(geofence.area / Math.PI) * 1000 // Convert area (sq km) to radius in meters
          : Number(geofence.length) * 500; // Assuming 'length' is the diameter, divide by 2 to get the radius



        const circle = new google.maps.Circle({
          center: { lat: geofence.latitude, lng: geofence.longitude },
          radius: radius,
          map: mapRef, // Attach the circle to the map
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
      } else {
        setAddress("Address not found");
      }
    } catch (error) {
      toast.error("An error occurred while fetching the address");
    }
  };

  const initializeDrawingManager = (map: google.maps.Map) => {
    const manager = new google.maps.drawing.DrawingManager({
      drawingMode: google.maps.drawing.OverlayType.POLYGON,
      drawingControl: newGeofenceMode,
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

    manager.setMap(map);

    google.maps.event.addListener(manager, "overlaycomplete", (event: { type: google.maps.drawing.OverlayType; overlay: google.maps.Polygon; }) => {
      if (event.type === google.maps.drawing.OverlayType.POLYGON) {
        const newPolygon = event.overlay as google.maps.Polygon;
        const path = newPolygon.getPath().getArray().map((latLng) => ({
          lat: latLng.lat(),
          lng: latLng.lng(),
        }));
        setPolygonPath(path);
        setCancelMode(true);
      }
    });

    google.maps.event.addListener(manager, "drawingmode_changed", () => {
      if (manager.getDrawingMode() === null) {
        setPolygonPath([]);
        setCancelMode(false);
      }
    });
  };

  const onMapLoad = (map: google.maps.Map) => {
    setMapRef(map);
    initializeDrawingManager(map);
  };

  const handleSearch = async (query: string) => {
    try {
      const response = await fetch(
        "        https://maps.googleapis.com/maps/api/place/textsearch/json?query=${query}&key=AIzaSyCTe2mRS9kE_xsZSuNp79zOUAw2PvutQuE&region=pk");
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        setSearchResult({ lat: location.lat, lng: location.lng });
        fetchAddress({ lat: location.lat, lng: location.lng });
        if (mapRef) {
          mapRef.setCenter({ lat: location.lat, lng: location.lng });
        }
      } else {
        toast.error("No results found.");
      }
    } catch (error) {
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
          if (mapRef) {
            mapRef.setCenter(location);
            toast.success("Centered map to your location");
          }
        },
        (error) => {
          toast.error("Error getting location: ${error.message}");
        }
      );
    } else {
      toast.error("Geolocation is not supported by this browser.");
    }
  };

  const handleAddNewGeofence = () => {
    setNewGeofenceMode(true);
    setPolygonPath([]);
    setSelectedGeofenceId(null);
    setCancelMode(false); // Hide cancel button when starting new geofence
  };

  const handleCancel = () => {
    setPolygonPath([]);
    setCancelMode(false); // Hide cancel button and clear polygon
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
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-geofence/${farmID}/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(geofence),
        });
        if (response.ok) {
          toast.success("Geofence saved successfully");
          setPolygonPath([]);
          setGeofenceArea("");
          setGeofenceLength("");
          setTimeout(() => {
            window.location.reload();
            fetchGeofences();
          }, 1000); 
        } else {
          toast.error("Failed to save geofence");
        }
      } catch (error) {
        toast.error("An error occurred while saving geofence: ${error}");
      }
    }
  };

  const handleSaveGeofence = async () => {
    if (polygonPath.length > 0) {
      const geofence = {
        name: selectedGeofenceId ? selectedGeofence?.name || "Existing Geofence" : "New Geofence",
        area: polygonPath, // Use the polygonPath as the area
        length: geofenceLength, // Ensure length is correctly set
        lat: polygonPath[0].lat, // Use the first point of the polygonPath for latitude
        lng: polygonPath[0].lng, // Use the first point of the polygonPath for longitude
      };

      // Calculate area and length of the polygon
      const path = polygonPath.map(coord => new google.maps.LatLng(coord.lat, coord.lng));
      const area = (google.maps.geometry.spherical.computeArea(path) / 1e6).toFixed(2);
      const length = (google.maps.geometry.spherical.computeLength(path) / 1e3).toFixed(2);

      const formattedGeofence = {
        geofence_name: geofence.name,
        geofence_latitude: geofence.lat,
        geofence_longitude: geofence.lng,
        geofence_area: area, // Area in square meters
        geofence_length: length, // Length in meters
      };

      setGeofenceLength(length); // Format length as a string with 2 decimal places
      setGeofenceArea(area); // Format area as a string with 2 decimal places

      if (selectedGeofenceId) {
        await updateGeofenceApi(selectedGeofenceId, formattedGeofence);
      } else {
        await saveGeofenceToApi(formattedGeofence);
      }
    } else {
      toast.error("No geofence data to save");
    }
  };


  const handleDeleteGeofence = async (id: number) => {
    const geofence = geofences.find(geofence => geofence.id === id);
    if (geofence) {
      setSelectedGeofenceId(id); // Set selectedGeofenceId for update
      setSelectedGeofence(geofence);
      if (selectedGeofenceId !== null) {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-geofence/${selectedGeofenceId}/`, {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
          });
          if (response.ok) {
            toast.success("Geofence deleted successfully");
            setSelectedGeofenceId(null);
            setPolygonPath([]);
            setGeofenceArea("");
            setGeofenceLength("");
            fetchGeofences(); // Refresh the list of geofences
          } else {
            toast.error("Failed to delete geofence");
          }
        } catch (error) {
          toast.error(`An error occurred while deleting geofence: ${error}`);
        }
      } else {
        toast.error("No geofence selected for deletion");
      }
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
          toast.success("Geofence updated successfully");
          setPolygonPath([]);
          setGeofenceArea("");
          setGeofenceLength("");
          // Add a 1-second delay
          setTimeout(() => {
            window.location.reload();
            fetchGeofences();
          }, 1000); 
        } else {
          toast.error("Failed to update geofence");
        }
      } catch (error) {
        toast.error(`An error occurred while updating geofence: ${error}`);
      }
    }
  };

  const handleCancelGeofence = () => {
    setPolygonPath([]);
    setCancelMode(false);
  };

  const handleNewGeofenceMode = () => {
    setNewGeofenceMode(true);
  };

  const handleCancelMode = () => {
    setNewGeofenceMode(false);
    setCancelMode(false);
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
            <div className="map-wrapper">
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
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false,
                    zoomControl: true,
                  }}
                >
                  {userLocation && <Marker position={userLocation} />}
                  {geofences.map((geofence) => (
                    <Polygon
                      key={geofence.id}
                      paths={geofence.coordinates}
                      options={{
                        fillColor: "#FF0000",
                        fillOpacity: 0.3,
                        strokeColor: "#FF0000",
                        strokeOpacity: 1.0,
                        strokeWeight: 2,
                      }}
                    />
                  ))}
                </GoogleMap>
              )}
            </div>
            <GeofenceList
              geofences={geofences}
              onEdit={(id) => handleEdit(id)}
              onDelete={(id) => handleDeleteGeofence(id)}
              onViewGeofence={handleViewGeofence}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeofencingMap;
