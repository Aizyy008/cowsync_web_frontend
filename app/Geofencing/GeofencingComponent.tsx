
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
import { Autocomplete } from '@react-google-maps/api';
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";



const containerStyle = {
  width: "100%",
  height: "500px",
};

const center = {
  lat: 31.5204, // Default center (Lahore, Punjab)
  lng: 74.3587,
};

const GeofencingMap: React.FC = () => {
  const [polygonPath, setPolygonPath] = useState<google.maps.LatLngLiteral[]>([]);
  const [searchResult, setSearchResult] = useState<google.maps.LatLngLiteral | null>(null);
  const [geofences, setGeofences] = useState<any[]>([]);
  const [selectedGeofenceId, setSelectedGeofenceId] = useState<number | null>(null);
  const [mapRef, setMapRef] = useState<google.maps.Map | null>(null);
  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [newGeofenceMode, setNewGeofenceMode] = useState<boolean>(false);
  const polygonRef = useRef<google.maps.Polygon | null>(null);
  const listenerRef = useRef<google.maps.MapsEventListener[]>([]);
  const [address, setAddress] = useState<string | null>(null);
  const [autocompleteRef, setAutocompleteRef] = useState<google.maps.places.Autocomplete | null>(null);



  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: "AIzaSyCTe2mRS9kE_xsZSuNp79zOUAw2PvutQuE",
    libraries: ["drawing", "places"], 
  });
  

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
  
  
  const fetchAddress = async (location: google.maps.LatLngLiteral) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${location.lat},${location.lng}&key=AIzaSyCTe2mRS9kE_xsZSuNp79zOUAw2PvutQuE`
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
        drawingModes: ["polygon"],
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

    google.maps.event.addListener(manager, "overlaycomplete", (event) => {
      if (event.type === google.maps.drawing.OverlayType.POLYGON) {
        const newPolygon = event.overlay as google.maps.Polygon;
        const path = newPolygon
          .getPath()
          .getArray()
          .map((latLng) => ({
            lat: latLng.lat(),
            lng: latLng.lng(),
          }));
        const newGeofence = {
          id: geofences.length + 1,
          name: `Geofence ${geofences.length + 1}`,
          area: path,
        };
        setGeofences([...geofences, newGeofence]);
        setSelectedGeofenceId(newGeofence.id);
        setNewGeofenceMode(false);
        toast.success("Geofence created successfully!");
        manager.setDrawingMode(null);
      }
    });

    google.maps.event.addListener(manager, "drawingmode_changed", () => {
      if (manager.getDrawingMode() === null) {
        setPolygonPath([]);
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
        `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${query}&key=AIzaSyCTe2mRS9kE_xsZSuNp79zOUAw2PvutQuE&region=pk`
      );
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
          fetchAddress(location);
        },
        () => {
          toast.error("Could not get your location");
        }
      );
    }
  };

  const handleAddNewGeofence = () => {
    setNewGeofenceMode(true);
    setPolygonPath([]);
    setSelectedGeofenceId(null);
  };

  const handleSaveGeofence = () => {
    if (newGeofenceMode) {
      toast.error("Complete drawing the geofence first");
      return;
    }
    if (selectedGeofenceId !== null) {
      setGeofences((prevGeofences) =>
        prevGeofences.map((geofence) =>
          geofence.id === selectedGeofenceId
            ? { ...geofence, area: polygonPath }
            : geofence
        )
      );
      toast.success("Geofence updated successfully!");
      setSelectedGeofenceId(null);
      setPolygonPath([]);
    } else {
      toast.error("No geofence selected for update");
    }
  };
  

  const handleDeleteGeofence = (id: number) => {
    const updatedGeofences = geofences.filter((geofence) => geofence.id !== id);
    setGeofences(updatedGeofences);
    toast.success("Geofence deleted successfully!");
    setPolygonPath([]);
    setSelectedGeofenceId(null);
    polygonRef.current?.setMap(null);
  };

  const onEdit = useCallback(() => {
    if (polygonRef.current) {
      const nextPath = polygonRef.current
        .getPath()
        .getArray()
        .map((latLng) => ({ lat: latLng.lat(), lng: latLng.lng() }));
      setPolygonPath(nextPath);
    }
  }, [setPolygonPath]);

  const onLoad = useCallback(
    (polygon: google.maps.Polygon) => {
      polygonRef.current = polygon;
      const path = polygon.getPath();
      listenerRef.current.push(
        path.addListener("set_at", onEdit),
        path.addListener("insert_at", onEdit),
        path.addListener("remove_at", onEdit)
      );
    },
    [onEdit]
  );

  const onUnmount = useCallback(() => {
    listenerRef.current.forEach((listener) => listener.remove());
    polygonRef.current = null;
  }, []);

  const calculateArea = (path: google.maps.LatLngLiteral[]) => {
    const googleMaps = window.google.maps;
    const polygon = new googleMaps.Polygon({ paths: path });
    const area = googleMaps.geometry.spherical.computeArea(polygon.getPath());
    return (area / 1000000).toFixed(2); // Convert to square kilometers
  };

  const calculateLength = (path: google.maps.LatLngLiteral[]) => {
    const googleMaps = window.google.maps;
    let length = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const point1 = new googleMaps.LatLng(path[i].lat, path[i].lng);
      const point2 = new googleMaps.LatLng(path[i + 1].lat, path[i + 1].lng);
      length += googleMaps.geometry.spherical.computeDistanceBetween(
        point1,
        point2
      );
    }
    return (length / 1000).toFixed(2); // Convert to kilometers
  };

  if (loadError) {
    return <div>Error loading Google Maps</div>;
  }

  const onPolygonComplete = (polygon: google.maps.Polygon) => {
    const path = polygon
      .getPath()
      .getArray()
      .map((latLng) => ({
        lat: latLng.lat(),
        lng: latLng.lng(),
      }));
  
    const newGeofence = {
      id: geofences.length + 1,
      name: `Geofence ${geofences.length + 1}`,
      area: path,
    };
  
    setGeofences([...geofences, newGeofence]);
    setSelectedGeofenceId(newGeofence.id);
    setNewGeofenceMode(false);
    toast.success("Geofence created successfully!");
  
    // Clear drawing mode after the polygon is complete
    if (mapRef) {
      const drawingManager = new google.maps.drawing.DrawingManager();
      drawingManager.setMap(null);
    }
  };

  

  return (
    <div className="bg-white font-sans leading-normal tracking-normal">
      <div className="flex flex-no-wrap">
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>
        <div className="flex flex-col w-full">
          <Header pageName=''/>
          <div className="flex flex-col w-full p-4">
            {isLoaded ? (
              <div className="flex flex-col items-center">
                 <input
                    id="autocomplete-input"
                    type="text"
                    placeholder="Search for location..."
                    className="form-control border rounded-md p-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-full"
                  />

                  {address && (
                    <p className="mt-2 text-lg text-gray-700">
                      Address: {address}
                    </p>
                  )}
                <div className="relative w-full h-[500px] rounded-lg shadow-lg overflow-hidden">
               
                  <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={center}
                    zoom={12}
                    onLoad={onMapLoad}
                  >
                    {polygonPath.length > 0 && (
                      <Polygon
                        path={polygonPath}
                        options={{
                          fillColor: "red",
                          fillOpacity: 0.4,
                          strokeColor: "red",
                          strokeOpacity: 0.8,
                          strokeWeight: 2,
                          clickable: false,
                          editable: true,
                          draggable: true,
                        }}
                      />
                    )}
                    {userLocation && (
                      <Marker
                        position={userLocation}
                        icon={{
                          url: "https://maps.google.com/mapfiles/kml/paddle/blu-circle.png",
                        }}
                      />
                    )}
                    {searchResult && <Marker position={searchResult} />}
                    <DrawingManager
                      onPolygonComplete={onPolygonComplete}
                      options={{
                        drawingControl: newGeofenceMode,
                        polygonOptions: {
                          editable: true,
                          draggable: true,
                          fillColor: "red",
                          fillOpacity: 0.4,
                          strokeColor: "red",
                          strokeOpacity: 0.8,
                          strokeWeight: 2,
                        },
                      }}
                    />
                  </GoogleMap>
                </div>

                <div className="mt-4 space-y-4 w-full max-w-2xl">
                  <div className="flex space-x-2">
                    <button
                      onClick={handleLiveLocation}
                      className="btn btn-primary flex items-center space-x-2 px-4 py-2 rounded-lg shadow-md bg-blue-500 text-white hover:bg-blue-600 transition-all"
                    >
                      <FaMapMarkerAlt />
                      <span>Go to My Location</span>
                    </button>
                    <button
                      onClick={handleAddNewGeofence}
                      className="btn btn-success flex items-center space-x-2 px-4 py-2 rounded-lg shadow-md bg-green-500 text-white hover:bg-green-600 transition-all"
                    >
                      <span>Add New Geofenced Area</span>
                    </button>
                    {selectedGeofenceId && (
                      <button
                        onClick={handleSaveGeofence}
                        className="btn btn-warning flex items-center space-x-2 px-4 py-2 rounded-lg shadow-md bg-yellow-500 text-white hover:bg-yellow-600 transition-all"
                      >
                        <span>Save Geofence</span>
                      </button>
                    )}
                  </div>

                

                  {geofences.length > 0 && (
                    <GeofenceList
                      geofences={geofences}
                      onViewGeofence={(geofence) => setPolygonPath(geofence.area)}
                      onEditGeofence={(geofence) => {
                        setSelectedGeofenceId(geofence.id);
                        setPolygonPath(geofence.area);
                      }}
                      onDeleteGeofence={handleDeleteGeofence}
                      calculateArea={calculateArea}
                      calculateLength={calculateLength}
                      selectedGeofenceId={selectedGeofenceId}
                      onSaveGeofence={handleSaveGeofence}
                      onCancelEdit={() => setSelectedGeofenceId(null)}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-[500px] w-full">
                <div className="w-16 h-16 border-4 border-t-4 border-blue-500 border-solid rounded-full animate-spin"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeofencingMap;