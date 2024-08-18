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
    const handleCreateFarm = (farm: { name: string; location: string }) => {
      console.log('New farm created:', farm);
      // Here you would handle the farm creation logic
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
      { title: "Health Monitoring", path: "/dashboard", icon: <RiHealthBookFill className="text-white" /> },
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
    <div className="flex min-h-screen " style={{ background: 'linear-gradient(to bottom, #0165b8, #0165b8)' }}>
      <div
        className={` min-h-screen p-5  ${
          open ? "w-72" : "w-20"
        } relative duration-300`}
        style={{ background: 'linear-gradient(to bottom, #0165b8, #0165b8)' }}
      >
        <BsArrowLeftShort
          className={`bg-white text-gray-800 text-3xl rounded-full absolute -right-3 top-9 border-2 border-gray-800 cursor-pointer ${
            !open && "rotate-180"
          }`}
          onClick={() => setOpen(!open)}
        />
        <div className="inline-flex items-center">
          <GiCow
            className={`bg-yellow-400 text-4xl rounded cursor-pointer block float-left mr-2 transition-transform duration-500 ${
              open && "rotate-[360deg]"
            }`}
          />
          <h1
            className={`text-white origin-left font-medium text-2xl transition-opacity duration-300  ${
              open ? "" : "scale-0"
            }`}
          >
            COWSYNC
          </h1>
        </div>

        <ul className=" pt-5">
          {Menus.map((menu, index) => (
            <React.Fragment key={index}>
              <Link href={menu.path ? menu.path : "#"} passHref>
                <li
                  className={`liquid-button text-white text-sm flex items-center gap-x-4 cursor-pointer p-2 rounded-md mt-2 ${
                    menu.spacing ? "mt-14" : "mt-3"
                  } `}
                  onClick={handleClick}
                >
                  <span className="text-2xl block float-left">
                    {menu.icon ? menu.icon : <RiDashboardFill className="text-yellow-400" />}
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
                      onClick={() => setSubmenuOpen(!submenuOpen) }
                    />
                  )}
                </li>
              </Link>
              {menu.submenu && submenuOpen && open && (
                <ul>
                  {menu.submenuItems.map((submenuItem, subIndex) => (
                    <Link href={submenuItem.path} key={subIndex} passHref>
                      <li
                        className={`text-white text-base font-medium flex items-center gap-x-4 cursor-pointer p-2  rounded-md  liquid-button mt-2  ml-10`}
                        onClick={handleClick}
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
     
    </div>
  );
};

export default Sidebar;