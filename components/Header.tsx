import React, { useState } from 'react';
import CustomButton from '../components/CustomButtons';
import mypic from "../assets/mypic.jpg"
import Image from "next/image";
import { FaBell } from 'react-icons/fa';
import { IoMdArrowDropdown } from 'react-icons/io';

const Header = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <div className="flex justify-between items-center p-4 border-b mr-5 ml-5 rounded-lg mt-2" style={{background:'rgba(0, 0, 0, 0.03)'}}>
      <h2 className="font-bold text-lg"> Dashboard</h2>
     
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
          <Image src={mypic} style={{ width: 32, height: 32 }} alt='No pic' className="rounded-full" />
            <span className="ml-2">Abdul Rehman Khan</span>
            <IoMdArrowDropdown className="ml-1" />
          </div>
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg p-4 z-10">
              <div className="flex items-center">
                <Image src={mypic} width={32} height={32} className="rounded-full" alt="User" />
                <span className="ml-2">Farm Owner</span>
              </div>
              <button className="mt-2 w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-200" onClick={() => {/* Navigate to settings */}}>
                Settings
              </button>
              <button className="mt-2 w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-200" onClick={() => {/* Handle logout */}}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;