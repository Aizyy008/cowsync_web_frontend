"use client";
import React, { useState, FormEvent } from "react";
import Link from "next/link";
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { MdAddHomeWork, MdOutlineSettings, MdLogout } from "react-icons/md";
import { BsArrowLeftShort, BsSearch, BsChevronDown } from "react-icons/bs";
import { RiDashboardFill, RiGpsFill, RiHealthBookFill } from "react-icons/ri";
import { FaPlus } from "react-icons/fa6";
import { LuMilk } from "react-icons/lu";
import { ImProfile } from "react-icons/im";
import { GiMilkCarton, GiCow } from "react-icons/gi";
import { TbReportAnalytics } from "react-icons/tb";
import { CgProfile } from "react-icons/cg";
import Image from "next/image";
import bgPic from "../assets/bgPic.jpg";
import CreateFarmModal from "../components/CreateFarmModal";
import { toast } from "react-toastify";

const Sidebar = () => {
  const [open, setOpen] = useState(true);
  const [submenuOpen, setSubmenuOpen] = useState(true);
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogout = async (e : FormEvent) => {
    e.preventDefault();

   if(typeof window !== "undefined"){
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/logout/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Ensure cookies (e.g., jwt) are sent with the request
      });
  
      if (response.status === 200) {
        // Remove JWT and other user-related data from cookies/localStorage
        Cookies.remove('jwt');
        localStorage.removeItem('jwt');
        localStorage.removeItem('FarmerUsername');
        localStorage.removeItem('FarmerPassword');
        localStorage.setItem('isAuthenticated', 'false');
  
        // Redirect to the login page after logout
        router.push('../Login');
      } else {
        console.error('Logout error:', response.statusText);
      }
    } catch (error) {
      console.error('Logout error: Please check your internet connection.', error);
    }
   }
  };
  const handleCreateFarm = async (name: string, location: string, image: File | null , e: FormEvent) => {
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
        alert(`sending response to create farm with farmerID: ${localStorage.getItem("farmer_id")}, Farm Name: ${name}, Farm Location: ${location} and Image: ${image!}`);
        if (response.ok) {
          alert("Farm creates sucessfully");
          setModalOpen(false); // Close the modal


          toast.success('Farm created successfully!'); // Show success toast

          
          router.push('../FarmOwnerDashboard');
        } else {
          alert('Farm creation error:'+ response.status);
          console.error('Farm creation error:', response.statusText);
        }
      } catch (error) {
        alert('Farm creation error: Please check your internet connection.'+ error);
        console.error('Farm creation error: Please check your internet connection.', error);
      }
    }
  };
  const Menus = [
    { title: "Create a new Farm", onClick: () => setModalOpen(true), icon: <FaPlus  className="text-white" />, spacing: true },
    { title: "Dashboard", path: "../FarmOwnerDashboard", icon: <RiDashboardFill className="text-white" />, spacing: true },
    { title: "Cow Management", path: "../CowRecords", icon: <MdAddHomeWork className="text-white" /> },
    { title: "Geofencing", path: "../geofencing", icon: <RiGpsFill className="text-white" /> },
    {
      title: "Milk Production",
      icon: <GiMilkCarton className="text-white" />,
      submenu: true,
      submenuItems: [ 
        { title: "Manage Milk Record", path: "../CowMilkRecords",icon: <LuMilk className="text-white"/> },
      ],
    },
    { title: "Health Monitoring", path: "../IOTDiseaseRecord", icon: <RiHealthBookFill className="text-white" /> },
    { title: "Report Analysis",path:"../FarmerReports", icon: <TbReportAnalytics className="text-white" /> },
    { title: "Profile", path: "/dashboard", icon: <CgProfile className="text-white" /> },
    { title: "Setting", icon: <MdOutlineSettings className="text-white" />,
      submenu: true,
      submenuItems: [
        { title: "Edit Profile", path: "../EditProfile", icon: <ImProfile className="text-white"/> },
      ], },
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
      className={`min-h-screen p-5 pt-8 ${
        open ? "w-72" : "w-20"
      } relative duration-300 bg-transparent`}
    >
      <BsArrowLeftShort
        className={`bg-white text-gray-800 text-3xl rounded-full absolute -right-3 top-9 border-2 border-gray-800 cursor-pointer ${
          !open && "rotate-180"
        }`}
        onClick={() => setOpen(!open)}
      />
      <div className="inline-flex items-center">
        <GiCow
          className={`bg-white text-4xl rounded cursor-pointer block float-left mr-2 transition-transform duration-500 ${
            open && "rotate-[360deg]"
          }`}
        />
        <h1
          className={`text-white origin-left font-medium text-2xl transition-opacity duration-300 ${
            open ? "" : "scale-0"
          }`}
        >
          COWSYNC
        </h1>
      </div>

      <ul className="pt-2">
        {Menus.map((menu, index) => (
          <React.Fragment key={index}>
            <Link href={menu.path ? menu.path : "#"} passHref>
              <li
                className={`text-white text-sm flex items-center gap-x-4 cursor-pointer p-2 hover:bg-blue-500 rounded-md mt-2 ${
                  menu.spacing ? "mt-8" : "mt-2"
                }`}
                onClick={menu.onClick}
              >
                <span className="text-2xl block float-left">
                  {menu.icon ? menu.icon : <RiDashboardFill className="text-white" />}
                </span>
                <span
                  className={`text-base font-medium flex-1 duration-200 ${
                    !open && "hidden"
                  }`}
                >
                  {menu.title}
                </span>
                {menu.submenu && open && (
                  <BsChevronDown
                    className={`${submenuOpen && "rotate-180"}`}
                    onClick={() => setSubmenuOpen(!submenuOpen)}
                  />
                )}
              </li>
            </Link>
            {menu.submenu && submenuOpen && open && (
              <ul>
                {menu.submenuItems.map((submenuItem, subIndex) => (
                  <Link href={submenuItem.path} key={subIndex} passHref>
                    <li
                      className={`text-white text-sm flex items-center gap-x-4 cursor-pointer p-2 hover:bg-blue-500 rounded-md ml-10`}
                    ><span className="text-2xl block float-left">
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
        onClose={() => setModalOpen(false)}
        onCreateFarm={handleCreateFarm}
      />
  </div>
);
};

export default Sidebar;