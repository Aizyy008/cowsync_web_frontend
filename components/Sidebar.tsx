"use client";
import React, { useState, FormEvent } from "react";
import Link from "next/link";
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { AiOutlineExperiment } from "react-icons/ai";
import { MdAddHomeWork, MdOutlineSettings, MdLogout } from "react-icons/md";
import { BsArrowLeftShort, BsSearch, BsChevronDown } from "react-icons/bs";
import { RiDashboardFill, RiGpsFill, RiHealthBookFill } from "react-icons/ri";
import { FaPlus, FaUserDoctor } from "react-icons/fa6";
import { LuMilk } from "react-icons/lu";
import { ImProfile } from "react-icons/im";
import { GiMilkCarton, GiCow } from "react-icons/gi";
import { GiFarmTractor } from 'react-icons/gi'; // Represents farming/tractor

import { TbReportAnalytics, TbPhotoSensor3 } from "react-icons/tb";
import { CgProfile } from "react-icons/cg";
import Image from "next/image";
import bgPic from "../assets/bgPic.jpg";
import CreateFarmModal from "../components/CreateFarmModal";
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';
import EditFarmModal from "./EditFarmModal";

const Sidebar = () => {
  const [open, setOpen] = useState(true);
  const [submenuStates, setSubmenuStates] = useState<{ [key: number]: boolean }>({});
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedFarm, setSelectedFarm] = useState<{
    id: number;
    name: string;
    location: string;
    imageUrl: string | null;
  } | null>(null);
  
  // const handleEditFarm = (farm: { id: number; name: string; location: string; imageUrl: string | null }) => {
  //   console.log("Edit Farm Clicked:", farm);
  //   setSelectedFarm({
  //     id: 1,
  //     name: "General solutions",
  //     location: "islamabad",
  //     imageUrl: null,
  //   });
  //   setEditModalOpen(true);
  // };

  const handleFarmUpdated = (updatedFarm: { id: number; name: string; location: string; imageUrl: string | null }) => {
    // Update the farm list or state accordingly
    setEditModalOpen(false);
    toast.dismiss();
    toast.success("Farm updated successfully!");
  };
  
  const handleFarmDeleted = () => {
    // Handle farm deletion logic, such as removing the farm from the list or state
    setEditModalOpen(false);
    toast.dismiss();
    toast.success("Farm deleted successfully!");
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

        if (response.status === 200) {
          // Remove cookies and clear local storage
          Cookies.remove('jwt');
          localStorage.clear();
  
          // Show a success toast
          toast.dismiss();
          toast.success("Logout successful! Redirecting to login page...", {
            duration: 3000, // 3 seconds
          });
  
          // Use a timeout for redirection
          setTimeout(() => {
            window.location.replace('../Login');
          }, 3000); // Redirect after 3 seconds
        } else {
          console.error('Logout error:', response.statusText);
          toast.dismiss();
          toast.error('Logout failed. Please try again.');
        }
      } catch (error) {
        console.error('Logout error: Please check your internet connection.', error);
        toast.dismiss();
        toast.error('Logout failed. Please check your internet connection.');
      }
    }
  };

  const handleCreateFarm = async (name: string, location: string, image: File | null, e: FormEvent) => {
    e.preventDefault();

    if (typeof window !== "undefined") {
      try {
        const formData = new FormData();
        formData.append('farmer', localStorage.getItem("farmer_id") || '');
        formData.append('farm_name', name);
        formData.append('farm_location', location);
        if (image) {
          formData.append('farm_image', image);
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-farm/`, {
          method: 'POST',
          body: formData
        });

        if (response.ok) {
          setModalOpen(false);
          setErrorMessage("");
          toast.success('Farm created successfully!');
          window.location.replace('../FarmOwnerDashboard');
          window.location.reload();
        } else {
          console.error('Farm creation error:', response.statusText);
        }
      } catch (error) {
        console.error('Farm creation error: Please check your internet connection.', error);
      }
    }
  };

  const handleEditFarm = async (name: string, location: string, image: File | null, e: FormEvent) => {
    e.preventDefault();
    
    
    if (typeof window !== "undefined") {
      try {
        const formData = new FormData();
        formData.append('farm_name', name || "");
        formData.append('farm_location', location || "");
        if (image) {
          formData.append('farm_image', image || "");
        }
        const farmID = localStorage.getItem("farm_id");
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-farm/${farmID}/`, {
          method: 'PUT',
          body: formData
        });
        if (response.ok) {
          setEditModalOpen(false);
          setErrorMessage("");

          const data = await response.json();
          toast.success('Farm updated successfully!');
      
          localStorage.setItem("selected_farm_name", data.farm_name);
          localStorage.setItem("selected_farm_location", data.farm_location);
          localStorage.setItem("selected_farm_image_url", data.farm_image);

        
          // Set a delay to close the modal and reload the page
          setTimeout(() => {
            setEditModalOpen(false);  // Close the modal
            // Redirect and reload
            window.location.replace('../FarmOwnerDashboard');
            window.location.reload();
          }, 2000);  // 2000 milliseconds = 2 seconds
        } else {
          toast.dismiss();
          toast.error("Farm updating error. Please try again later.");
          console.error('Farm updating error:', response.statusText);
        }
      } catch (error) {
        toast.dismiss();
        toast.error("Farm updating error: Please check your internet connection.");
        console.error('Farm creation error: Please check your internet connection.', error);
      }
    }
  };

  const deleteFarm = async () => {
    if (typeof window !== "undefined") {
      if (window.confirm('Are you sure you want to delete this cow?')) {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-farm/${Number(localStorage.getItem("farm_id"))}/`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
            }
          });
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          toast.dismiss();
          toast.success("Farm record deleted successfully.");
          // Set a delay to close the modal and reload the page
          setTimeout(() => {
            setEditModalOpen(false);  // Close the modal
            window.location.replace('../FarmOwnerDashboard');
            window.location.reload();
          }, 2000);  // 2000 milliseconds = 2 seconds
        
        } catch (e) {
          toast.dismiss();
          toast.error(`Server error: Failed to delete farm record.${e}`);
          console.error("Failed to delete cow record:", e);
        }
      }
    }
  };

  

  const toggleSubmenu = (index: number) => {
    setSubmenuStates((prevState) => ({
      ...prevState,
      [index]: !prevState[index] || false,
    }));
  };

  const handleClose = ()=>{
    setModalOpen(false);
    setErrorMessage('');
  }

  const handleEditClose = ()=>{
    setEditModalOpen(false);
    setErrorMessage('');
  }

  const Menus = [
    
    { title: "Dashboard", path: "../FarmOwnerDashboard", icon: <RiDashboardFill className="text-white" />, spacing: true },
    { title: "Create a new Farm", onClick: () => setModalOpen(true), icon: <FaPlus className="text-white" /> },
    { title: "Manage Farm Details",path: "../FarmOwnerFarmRecords" , icon: <GiFarmTractor className="text-white" /> },
    { title: "Cow Management", path: "../CowRecords", icon: <MdAddHomeWork className="text-white" /> },
    { title: "Geofencing", path: "../Geofencing", icon: <RiGpsFill className="text-white" /> },
    { title: "Manage Milk Record", path: "../CowMilkRecords", icon: <GiMilkCarton className="text-white" /> },
    {
      title: "Health Monitoring", icon: <RiHealthBookFill className="text-white" />, submenu: true,
      submenuItems: [
        { title: "Health Measures", path: "../IoTSensorDetails", icon: <TbPhotoSensor3 className="text-white" /> },
        { title: "Disease Prevention", path: "../DiseasePreventions", icon: <AiOutlineExperiment className="text-white" /> },
        { title: "Contact veterinarian", path: "../ContactVeterinary", icon: <FaUserDoctor className="text-white" /> },
      ],
    },
    { title: "Report Analysis", path: "../FarmerReports", icon: <TbReportAnalytics className="text-white" /> },
    {
      title: "Setting", icon: <MdOutlineSettings className="text-white" />,
      submenu: true,
      submenuItems: [
        // { title: "Edit Farm", onClick: () => setEditModalOpen(true),path:"", icon: <GiFarmTractor className="text-white" /> },
        { title: "Edit Profile", path: "../EditProfile", icon: <ImProfile className="text-white" /> },
        
      ],
    },
    { title: "Logout", onClick: handleLogout, icon: <MdLogout className="text-white" /> },
  ];

  return (
    <div className="flex min-h-screen relative "
    style={{
      background: 'linear-gradient(145deg, #00A3FF, #4B0082, #001F54)', // Gradient from cyan to deep indigo and dark blue
      boxShadow: '0 8px 16px rgba(0, 0, 0, 0.3), inset 0 1px 5px rgba(255, 255, 255, 0.2)',
      
    }}>
      
      <div
        className={`min-h-screen p-5 pt-8 ${open ? "w-72" : "w-20"} relative duration-300 bg-transparent`}
      >
        <BsArrowLeftShort
          className={`bg-white text-gray-800 text-3xl rounded-full absolute -right-3 top-9 border-2 border-gray-800 cursor-pointer ${!open && "rotate-180"}`}
          onClick={() => setOpen(!open)}
        />
        <div className="inline-flex items-center">
          <GiCow
            className={`bg-white text-4xl rounded cursor-pointer block float-left mr-2 transition-transform duration-500 ${open && "rotate-[360deg]"}`}
          />
          <h1
            className={`text-white origin-left font-medium text-2xl transition-opacity duration-300 ${open ? "" : "scale-0"}`}
          >
            COWSYNC
          </h1>
        </div>

        <ul className="pt-2">
          {Menus.map((menu, index) => (
            <React.Fragment key={index}>
              <Link href={menu.path ? menu.path : "#"} passHref>
                <li
                  className={`text-white text-sm flex items-center gap-x-4 cursor-pointer p-2 hover:bg-blue-500 rounded-md mt-2 ${menu.spacing ? "mt-8" : "mt-2"}`}
                  onClick={menu.onClick ? menu.onClick : () => toggleSubmenu(index)}
                >
                  <span className="text-2xl block float-left">
                    {menu.icon ? menu.icon : <RiDashboardFill className="text-white" />}
                  </span>
                  <span className={`text-base font-medium flex-1 duration-200 ${!open && "hidden"}`}>
                    {menu.title}
                  </span>
                  {menu.submenu && open && (
                    <BsChevronDown
                      className={`${submenuStates[index] && "rotate-180"}`}
                    />
                  )}
                </li>
              </Link>
              {menu.submenu && submenuStates[index] && open && (
                <ul>
                  {menu.submenuItems.map((submenuItem, subIndex) => (
                    <Link href={submenuItem.path} key={subIndex} passHref>
                      <li
                        className={`text-white text-sm flex items-center gap-x-4 cursor-pointer p-2 hover:bg-blue-500 rounded-md ml-10`}
                      >
                        <span className="text-2xl block float-left">
                          {submenuItem.icon}
                        </span>
                        <span className="text-base font-medium flex-1 duration-200">
                          {submenuItem.title}
                        </span>
                      </li>
                    </Link>
                  ))}
                </ul>
              )}
            </React.Fragment>
          ))}
        </ul>
      </div>
      <CreateFarmModal
        isOpen={modalOpen}
        onClose={handleClose}
        onCreateFarm={handleCreateFarm}
      />
      <EditFarmModal
      isOpen = {editModalOpen}
      onClose={handleEditClose}
      onEditFarm={handleEditFarm}
      onDeleteFarm={deleteFarm}
      />
    </div>
  );
};

export default Sidebar;