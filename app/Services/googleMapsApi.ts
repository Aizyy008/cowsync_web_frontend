// app/services/googleMapsApi.ts

// Function to get the user's current location
export const fetchLocationDetails = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          },
          (error) => {
            reject(error);
          }
        );
      } else {
        reject(new Error('Geolocation is not supported by this browser.'));
      }
    });
  };
  
  // Function to fetch nearby veterinary doctors
  export const fetchNearbyVets = async (lat: number, lng: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/nearby-vets?lat=${lat}&lng=${lng}`);
      if (!response.ok) throw new Error('Failed to fetch nearby vets');
      return await response.json();
    } catch (error) {
      console.error('Error fetching nearby vets:', error);
      return [];
    }
  };
  