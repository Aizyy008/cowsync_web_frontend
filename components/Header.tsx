import React, { useState, useEffect, FormEvent,useRef } from 'react';
import { FaBell } from 'react-icons/fa';
import { IoMdArrowDropdown } from 'react-icons/io';
import { Farm } from '@/types/types';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import noFarmImage from "../assets/no-farm.png";
import noUserImage from "../assets/no-user-image.png";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Image from 'next/image';

interface HeaderProps {
  pageName: string; // Add a prop for the page name
}

const Header: React.FC<HeaderProps> = ({ pageName }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>("");
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [userRole, setUserRole] = useState<string>("");
  const [userImage, setUserImage] = useState<string>(noUserImage.src);
  const [userFullName, setUserFullName] = useState<string>("User");
  const router = useRouter();
  const userMenuRef = useRef<HTMLDivElement>(null); // Ref for the user menu

  const fetchFarmerAllFarms = async () => {
    if (typeof window !== "undefined") {
      try {
        const farmerId = localStorage.getItem('farmer_id');
        if (!farmerId) {
          console.error('No farmer ID found in localStorage');
          return;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farmer-all-farms/${farmerId}/`);
        if (response.ok) {
          const farmsData = await response.json();
          setFarms(farmsData);

          const storedFarmId = localStorage.getItem('farm_id');
          if (storedFarmId) {
            const farm = farmsData.find((farm: Farm) => farm.farmID.toString() === storedFarmId);
            setSelectedFarmId(storedFarmId);
            setSelectedFarm(farm || null);
          } else {
            setSelectedFarmId("");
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
          localStorage.clear();
          toast.success("Logout successful! Redirecting to login page...", {
            autoClose: 3000,
            onClose: () => window.location.replace('../Login'),
          });
        } else {
          console.error('Logout error:', response.statusText);
        }
      } catch (error) {
        console.error('Logout error: Please check your internet connection.', error);
      }
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserRole(localStorage.getItem('user_role') || "");
      setUserImage(localStorage.getItem('user_image_url') || noUserImage.src);
      setUserFullName(localStorage.getItem('user_fullname') || "User");
    }
    fetchFarmerAllFarms();
  }, []);

  useEffect(() => {
    if (farms.length > 0) {
      const storedFarmId = localStorage.getItem('farm_id');
      if (storedFarmId) {
        const farm = farms.find((farm: Farm) => farm.farmID.toString() === storedFarmId);
        setSelectedFarmId(storedFarmId);
        setSelectedFarm(farm || null);
      }
    }
  }, [farms]);

  const handleSettingsNavigation = () => {
    if (userRole === 'Admin') {
      window.location.replace('../AdminEditInfo');
    } else if (userRole === 'Farmer') {
      window.location.replace('../EditProfile');
    } else {
      console.error('Unknown user role');
    }
  };

  const handleFarmChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedFarmId = event.target.value;
    const farm = farms.find((farm) => farm.farmID.toString() === selectedFarmId) || null;

    if (typeof window !== "undefined") {
      if (farm) {
        localStorage.setItem('farm_id', selectedFarmId);
        localStorage.setItem('selected_farm_name', farm.farm_name);
        localStorage.setItem('selected_farm_location', farm.farm_location);
        localStorage.setItem('selected_farm_image_url', farm.farm_image_url || noFarmImage.src);
      } else {
        localStorage.removeItem('farm_id');
        localStorage.removeItem('selected_farm_name');
        localStorage.removeItem('selected_farm_image_url');
      }
    }

    setSelectedFarmId(selectedFarmId);
    setSelectedFarm(farm);
    setShowUserMenu(false);
    window.location.reload();
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
      setShowUserMenu(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="flex flex-col p-4 border mr-5 ml-5 rounded-lg mt-2 mb-5 bg-white">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">
          {pageName || (userRole === 'Admin' ? "Admin Dashboard" : "Farmer Dashboard")}
        </h1>
        {userRole === 'Admin' && (
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
            <img
                src={userImage}
                width={32}
                height={32}
                className="rounded-full"
                alt="User"
              />
              <span className="font-medium text-gray-900">
                {userFullName}
              </span>
            </div>
          </div>
        )}
        {userRole === 'Farmer' && (
          <div className="flex items-center space-x-4">
            <div className="relative">
              <FaBell
                className="text-gray-800 cursor-pointer"
                onClick={() => setShowNotifications(!showNotifications)}
              />
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-lg p-4 z-20">
                  <p className="text-gray-800">You have 6 new notifications</p>
                </div>
              )}
            </div>
            <div className="relative"ref={userMenuRef}>
              <div className="flex items-center cursor-pointer" onClick={() => setShowUserMenu(!showUserMenu)}>
                {selectedFarm ? (
                  <>
                    <img
                      src={(typeof window !== "undefined" && localStorage.getItem('selected_farm_image_url')?.startsWith('/_next/static/media/') ? noFarmImage.src : localStorage.getItem('selected_farm_image_url')) || noFarmImage.src}
                      style={{ width: 32, height: 32 }}
                      alt={selectedFarm.farmID.toString()}
                      className="rounded-full"
                    />
                    <span className="ml-2">{typeof window !== "undefined" && localStorage.getItem('selected_farm_name')}</span>
                  </>
                ) : (
                  <>
                  <img
                      src={noFarmImage.src}
                      style={{ width: 32, height: 32 }}
                      alt="No Farm Selected"
                      className="rounded-full"
                    />
                    <span className="ml-2">Select Farm</span>
                  </>
                )}
                <IoMdArrowDropdown className="ml-1" />
              </div>
              {showUserMenu && (
                <div className="absolute -left-12 mt-2 w-{60} bg-white shadow-lg rounded-lg p-4 z-20">
                  <select
                    className="mt-3 w-full px-6 py-2 bg-white rounded-md text-gray-800"
                    value={selectedFarmId}
                    onChange={handleFarmChange}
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
        )}
      </div>
      <ToastContainer position="top-center" autoClose={5000} />
    </div>
  );
};

export default Header;
