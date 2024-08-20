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
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Sidebar = () => {
  const [open, setOpen] = useState(true);
  const [submenuStates, setSubmenuStates] = useState<{ [key: number]: boolean }>({});
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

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
          Cookies.remove('jwt');
          localStorage.clear();
          toast.success("Logout successful! Redirecting to login page...", {
            autoClose: 3000, // 3 seconds
            onClose: () => window.location.replace('../Login') // Redirect after the toast closes
          });
        } else {
          console.error('Logout error:', response.statusText);
          toast.error('Logout failed. Please try again.');
        }
      } catch (error) {
        console.error('Logout error: Please check your internet connection.', error);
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

  

  const toggleSubmenu = (index: number) => {
    setSubmenuStates((prevState) => ({
      ...prevState,
      [index]: !prevState[index],
    }));
  };

  const handleClose = ()=>{
    setModalOpen(false);
    setErrorMessage('');
  }

  const Menus = [
    { title: "Create a new Farm", onClick: () => setModalOpen(true), icon: <FaPlus className="text-white" />, spacing: true },
    { title: "Dashboard", path: "../FarmOwnerDashboard", icon: <RiDashboardFill className="text-white" />, spacing: true },
    { title: "Cow Management", path: "../CowRecords", icon: <MdAddHomeWork className="text-white" /> },
    { title: "Geofencing", path: "", icon: <RiGpsFill className="text-white" /> },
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
        // { title: "Edit Farm", path: "../EditProfile", icon: <GiFarmTractor className="text-white" /> },
        { title: "Edit Profile", path: "../EditProfile", icon: <ImProfile className="text-white" /> },
        
      ],
    },
    { title: "Logout", onClick: handleLogout, icon: <MdLogout className="text-white" /> },
  ];

  return (
    <div className="flex min-h-screen relative ">
      <Image
        src={bgPic}
        alt="login banner"
        layout="fill"
        objectFit="cover"
      />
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
      
    </div>
  );
};

export default Sidebar;
