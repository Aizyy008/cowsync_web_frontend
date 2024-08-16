import React, { useState, useEffect, FormEvent } from 'react';
import { FaBell } from 'react-icons/fa';
import { IoMdArrowDropdown } from 'react-icons/io';
import { Farm } from '@/types/types';
import noImage from "../assets/no-image.png";
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

const Header = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>(""); // Initialize as empty string
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const router = useRouter();

  // Function to fetch farms associated with the farmer
  const fetchFarmerAllFarms = async () => {
    if (typeof window !== "undefined") {
      try {
        const farmerId = localStorage.getItem('farmer_id'); // Retrieve farmer ID from localStorage
        if (!farmerId) {
          console.error('No farmer ID found in localStorage');
          return;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farmer-all-farms/${farmerId}/`);
        if (response.ok) {
          const farmsData = await response.json();
          setFarms(farmsData);

          // Set selected farm based on stored ID
          const storedFarmId = localStorage.getItem('farm_id');
          if (storedFarmId) {
            const farm = farmsData.find((farm: Farm) => farm.farmID.toString() === storedFarmId);
            setSelectedFarmId(storedFarmId);
            setSelectedFarm(farm || null);
          } else {
            setSelectedFarmId(""); // Ensure placeholder is selected if no farm ID is stored
          }
        }
      } catch (e) {
        console.error('Error fetching farms:', e);
      }
    }
  };

  const handleLogout = async (e: FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/logout/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        });

        if (response.ok) {
          Cookies.remove('jwt');
          localStorage.removeItem('jwt');
          localStorage.removeItem('FarmerUsername');
          localStorage.removeItem('FarmerPassword');
          localStorage.setItem('isAuthenticated', 'false');
          router.push('../Login');
        } else {
          console.error('Logout error:', response.statusText);
        }
      } catch (error) {
        console.error('Logout error: Please check your internet connection.', error);
      }
    }
  };

  // Fetch farms when the component mounts
  useEffect(() => {
    fetchFarmerAllFarms();
    // Fetch and store farm ID based on farm name
    fetchFarmIDByFarmerIDandFarmName();
  }, []);

  // Update selected farm based on new farms data
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (farms.length > 0) {
        const storedFarmId = localStorage.getItem('farm_id');
        if (storedFarmId) {
          const farm = farms.find((farm: Farm) => farm.farmID.toString() === storedFarmId);
          setSelectedFarmId(storedFarmId);
          setSelectedFarm(farm || null);
        } else {
          setSelectedFarmId(""); // Ensure placeholder is selected if no farm ID is stored
        }
      }
    }
  }, [farms]);
  const handleSettingsNavigation = () => {
    if (userRole === 'Admin') {
      router.push('../AdminEditInfo');
    } else if (userRole === 'Farmer') {
      router.push('../EditProfile');
    } else {
      console.error('Unknown user role');
    }
  };
  // Handle farm selection change
  const handleFarmChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedFarmId = event.target.value;
    const farm = farms.find((farm) => farm.farmID.toString() === selectedFarmId) || null;

    if (typeof window !== "undefined") {
      if (farm) {
        localStorage.setItem('farm_id', selectedFarmId); // Update farm_id in localStorage
        localStorage.setItem('selected_farm_name', farm.farm_name); // Store farm name
        localStorage.setItem('selected_farm_image_url', farm.farm_image_url || noImage.src); // Store farm image URL
      } else {
        localStorage.removeItem('farm_id'); // Remove farm ID if no valid selection
        localStorage.removeItem('selected_farm_name'); // Remove farm name if no valid selection
        localStorage.removeItem('selected_farm_image_url'); // Remove farm image URL if no valid selection
      }
    }

    setSelectedFarmId(selectedFarmId); // Update state
    setSelectedFarm(farm); // Set selected farm details
    setShowUserMenu(false); // Close the menu after selection
    window.location.reload(); // Reload the page to reflect changes
  };

  // Function to fetch farm ID based on farmer ID and farm name
  const fetchFarmIDByFarmerIDandFarmName = async () => {
    if (typeof window !== "undefined") {
      try {
        const farmerId = localStorage.getItem('farmer_id'); // Retrieve farmer ID from localStorage
        if (!farmerId) {
          console.error('No farmer ID found in localStorage');
          return;
        }
        const farmName = localStorage.getItem('selected_farm_name'); // Retrieve farm name from localStorage
        if (!farmName) {
          console.error('No farm name found in localStorage');
          return;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-farmID-by-farmerID-and-name/${farmerId}/name/${farmName}/`);
        if (response.ok) {
          const data = await response.json();
          localStorage.setItem('farm_id', data.farmID); // Update farm_id in localStorage
        }
      } catch (e) {
        console.error('Error fetching farm ID:', e);
      }
    }
  };

  // Get user role from localStorage
  const userRole = typeof window !== "undefined" ? localStorage.getItem('user_role') : '';

  return (
    <div className="flex flex-col p-4 border-b mr-5 ml-5 rounded-lg mt-2 mb-5 bg-white">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-lg">Dashboard</h2>

        <div className="flex items-center space-x-4">
          <div className="relative">
            <FaBell
              className="text-gray-800 cursor-pointer"
              onClick={() => setShowNotifications(!showNotifications)}
            />
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-lg p-4 z-10">
                <p className="text-gray-800">You have 6 new notifications</p>
                {/* Add more notification details here */}
              </div>
            )}
          </div>

          <div className="relative">
            <div className="flex items-center cursor-pointer" onClick={() => setShowUserMenu(!showUserMenu)}>
              {selectedFarm ? (
                <>
                  <img
                    src={typeof window !== "undefined" && localStorage.getItem('selected_farm_image_url') || noImage.src}
                    style={{ width: 32, height: 32 }}
                    alt={selectedFarm.farmID.toString()}
                    className="rounded-full"
                  />
                  <span className="ml-2">{typeof window !== "undefined" && localStorage.getItem('selected_farm_name')}</span>
                </>
              ) : (
                <>
                  <img
                    src={noImage.src}
                    style={{ width: 32, height: 32 }}
                    alt="No Farm Selected"
                    className="rounded-full"
                  />
                  <span className="ml-2">Select Farm</span>
                </>
              )}
              <IoMdArrowDropdown className="ml-1" />
            </div>
            {showUserMenu && userRole === 'Farmer' && ( // Conditionally render dropdown
              <div className="absolute left-[-50px] mt-2 w-48 bg-white shadow-lg rounded-lg p-4 z-10">
                <select
                  className="mt-3 w-full px-6 py-2 bg-white rounded-md text-gray-800"
                  value={selectedFarmId}
                  onChange={handleFarmChange} // Handle farm selection change
                >
                  <option value="" disabled>Select Farm</option>
                  {farms.map((farm) => (
                    <option key={farm.farmID} value={farm.farmID}>
                      {farm.farm_name} ({farm.farmID})
                    </option>
                  ))}
                </select>

                <button className="mt-2 w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-200" onClick={handleSettingsNavigation}>
                  Settings
                </button>
                <button className="mt-2 w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-200" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;