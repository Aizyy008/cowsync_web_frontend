/* eslint-disable react-hooks/exhaustive-deps */
"use client";
import React, { useState, useRef, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import TextField from '@mui/material/TextField';
import Rating from '@mui/material/Rating';
import { GoogleMap, Marker, useJsApiLoader, InfoWindow } from '@react-google-maps/api';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import noImage from '../../assets/no-cow-image.png';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import Image from 'next/image';

const containerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '15px',
  boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
  marginBottom: '20px',
};

const defaultLocation = { lat: 31.5497, lng: 74.3436 }; // Default to Lahore, Pakistan

const MapWithVets: React.FC = () => {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [vets, setVets] = useState<any[]>([]);
  const [selectedVet, setSelectedVet] = useState<any | null>(null);
  const [locationDetails, setLocationDetails] = useState<string | null>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_MAPS_API_KEY || "",
    libraries: ["drawing", "places", "geometry"],
  });

  useEffect(() => {
    if (isLoaded && inputRef.current) {
      autocompleteRef.current = new google.maps.places.Autocomplete(inputRef.current, {
        types: ['geocode'],
        componentRestrictions: { country: 'pk' },
      });

      autocompleteRef.current.addListener('place_changed', handlePlaceSelect);
    }
  }, [isLoaded]);

  useEffect(() => {
    if (location) {
      fetchLocationDetails(location.lat, location.lng);
      fetchNearbyVets(location.lat, location.lng);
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
          console.error('Error fetching current location:', error);
          setLocation(defaultLocation); // Fallback to default location
          map?.setCenter(defaultLocation); // Center the map to default location
        },
        { timeout: 10000 } // Timeout for geolocation request
      );
    } else {
      console.error('Geolocation is not supported by this browser.');
      setLocation(defaultLocation); // Fallback to default location
      map?.setCenter(defaultLocation); // Center the map to default location
    }
  };

  const fetchLocationDetails = async (lat: number, lng: number) => {
    try {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (results && status === 'OK' && results[0]) {
          setLocationDetails(results[0].formatted_address);
        } else {
          console.error('Geocode was not successful for the following reason:', status);
          setLocationDetails('Unable to retrieve location details.');
        }
      });
    } catch (error) {
      console.error('Failed to fetch location details:', error);
    }
  };

  const fetchNearbyVets = (lat: number, lng: number) => {
    if (!map) return; 
  
    const service = new google.maps.places.PlacesService(map);
    const request: google.maps.places.PlaceSearchRequest = {
      location: new google.maps.LatLng(lat, lng),
      radius: 5000, 
      type: 'veterinary_care', 
    };
  
    service.nearbySearch(request, (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK) {
        const formattedVets = results?.map((place) => ({
          id: place.place_id,
          name: place.name,
          lat: place.geometry?.location?.lat() || defaultLocation.lat,
          lng: place.geometry?.location?.lng() || defaultLocation.lng,
          address: place.vicinity || 'No address available',
          contact: place.formatted_phone_number || 'No contact available',
          specialty: 'Veterinary Care',
          rating: place.rating || 4.5,
          availability: place.opening_hours?.open_now ? 'Open Now' : 'Closed',
          services: ['Surgery', 'Vaccination', 'Emergency Care'],
          image: place.photos?.[0]?.getUrl({ maxWidth: 150, maxHeight: 100 }) || noImage.src,
        }));
        (formattedVets || []).forEach((vet, index) => {
          service.getDetails(
            { placeId: vet.id || "" }, // Use logical OR (||) instead of bitwise OR (|)
            (placeDetails, placeDetailsStatus) => {
              if (placeDetailsStatus === google.maps.places.PlacesServiceStatus.OK && placeDetails) {
                // Update vet with contact number
                formattedVets![index].contact = placeDetails.formatted_phone_number || 'No contact available';
              } else {
                console.error('Failed to fetch place details:', placeDetailsStatus);
                formattedVets![index].contact = 'No contact available';
              }
        
              // After fetching details for all places, update the state
              if (index === formattedVets!.length - 1) {
                setVets([...formattedVets!]);
              }
            }
          );
        });
        
        
      } else {
        console.error('Failed to fetch nearby vets:', status);
      }
    });
  };
  

  const handleVetClick = (vet: any) => {
    setSelectedVet(vet);
  };

  return (
    <div className="bg-white font-sans leading-normal tracking-normal">
      <div className="flex flex-no-wrap">
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>
        <div className="flex flex-col w-full">
          <Header pageName='Veterinary Doctors'/>
          <div className="flex flex-col w-full p-4 px-9">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
              <IconButton 
                onClick={getCurrentLocation}
                sx={{
                  backgroundColor: '#1976d2',
                  color: '#fff',
                  padding: '10px',
                  borderRadius: '50%',
                  transition: 'background-color 0.3s ease',
                  '&:hover': {
                    backgroundColor: '#155a9c',
                  },
                }}
              >
                <LocationOnIcon />
              </IconButton>
              <TextField
                inputRef={inputRef}
                placeholder="Enter a location"
                fullWidth
                variant="outlined"
                sx={{
                  backgroundColor: '#fff',
                  borderRadius: '30px',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)',
                  '& .MuiOutlinedInput-root': {
                    paddingLeft: '15px',
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    border: 'none',
                  },
                }}
              />
            </Box>

            {locationDetails && (
              <Typography
                variant="body2"
                sx={{
                  mb: 2,
                  color: '#333',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <LocationOnIcon sx={{ marginRight: '5px' }} />
                Current Location: {locationDetails}
              </Typography>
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
                {vets.map((vet) => (
                  <Marker
                    key={vet.id}
                    position={{ lat: vet.lat, lng: vet.lng }}
                    onClick={() => handleVetClick(vet)}
                  />
                ))}

                {selectedVet && (
                  <InfoWindow
                    position={{ lat: selectedVet.lat, lng: selectedVet.lng }}
                    onCloseClick={() => setSelectedVet(null)}
                  >
                    <div>
                      <Typography variant="h6">{selectedVet.name}</Typography>
                      <Typography variant="body2">{selectedVet.address}</Typography>
                      <Typography variant="body2">{selectedVet.contact}</Typography>
                      <Typography variant="body2">{selectedVet.specialty}</Typography>
                      <Typography variant="body2">{selectedVet.availability}</Typography>
                      <Rating
                        name="vet-rating"
                        value={selectedVet.rating}
                        precision={0.5}
                        readOnly
                        size="small"
                      />
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            )}

            <h5  className="text-4xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 p-2 m-8">
              Veterinary Doctors Nearby
            </h5>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: 3,
              }}
            >
              {vets.map((vet) => (
                <Box
                  key={vet.id}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    backgroundColor: '#fff',
                    borderRadius: '15px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                    transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-5px)',
                      boxShadow: '0 8px 15px rgba(0, 0, 0, 0.2)',
                    },
                  }}
                  onClick={() => handleVetClick(vet)}
                >
                 <img
                    src={vet.image}
                    alt={vet.name}
                    style={{
                      width: '100%',
                      height: '150px',
                      objectFit: 'cover',
                    }}
                  />
                  <Box
                    sx={{
                      p: 2,
                      width: '100%',
                      height: '100%',
                      background: 'linear-gradient(135deg, #f5f7fa, #c3cfe2)',
                    }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 'bold', fontSize: '1.2rem', mb: 1 }}>
                      {vet.name}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#777', mb: 1 }}>
                      {vet.address}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#777', mb: 1 }}>
                      {vet.contact}
                    </Typography>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Rating
                        name="vet-rating"
                        value={vet.rating}
                        precision={0.5}
                        readOnly
                        size="small"
                      />
                      <Typography variant="body2" sx={{ color: '#777' }}>
                        ({vet.rating})
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <AccessTimeIcon sx={{ color: '#1976d2' }} />
                      <Typography variant="body2" sx={{ color: vet.availability === 'Open Now' ? '#4caf50' : '#f44336' }}>
                        {vet.availability}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <LocalHospitalIcon sx={{ color: '#1976d2' }} />
                      <Typography variant="body2" sx={{ color: '#777' }}>
                        {vet.services.join(', ')}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapWithVets;
