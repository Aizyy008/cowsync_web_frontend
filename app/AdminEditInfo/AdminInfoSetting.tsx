"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import React, { useState, useCallback } from 'react';
import { AdminInfo } from '../../types/types';

const initialAdminInfo: AdminInfo = {
  email: 'example@gmail.com',
  address: '123 Main St, City, Country',
  firstName: 'Abdul Rehman',
  lastName: 'khan',
  phone: '+92 3378087645',
  gender: 'Select',
  image: null,
};

const AdminInfoSetting: React.FC = () => {
  const [userInfo, setUserInfo] = useState<AdminInfo>(initialAdminInfo);
  const [showPasswordModal, setShowPasswordModal] = useState<boolean>(false);
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [image, setImage] = useState<File | null>(null);

  const handleSave = useCallback(() => {
    console.log(userInfo);
  }, [userInfo]);

  const closeModal = useCallback(() => {
    setShowPasswordModal(false);
  }, []);

  const handlePasswordChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handlePasswordSave = useCallback(() => {
    // Implement password change logic here
    console.log(passwords);
    setShowPasswordModal(false);
  }, [passwords]);

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
      setUserInfo((prev) => ({ ...prev, image: URL.createObjectURL(e.target.files[0]) }));
    }
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <Sidebar />
      <div className="flex flex-col w-full">
        <Header />
        <div className="min-h-screen bg-gray-100 p-4">
          <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-4">Personal Info</h1>
            <div className="flex flex-col items-center">
              <div className="relative">
                {userInfo.image ? (
                  <img src={userInfo.image} alt="Profile" className="w-32 h-32 rounded-full object-cover" />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center text-4xl text-gray-700">
                    {userInfo.firstName.charAt(0)}{userInfo.lastName.charAt(0)}
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                  onChange={handleImageChange}
                />
              </div>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">First Name</label>
                <input
                  type="text"
                  value={userInfo.firstName}
                  onChange={(e) => setUserInfo((prev) => ({ ...prev, firstName: e.target.value }))}
                  className="w-full border border-gray-300 p-2 rounded"
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Last Name</label>
                <input
                  type="text"
                  value={userInfo.lastName}
                  onChange={(e) => setUserInfo((prev) => ({ ...prev, lastName: e.target.value }))}
                  className="w-full border border-gray-300 p-2 rounded"
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={userInfo.email}
                  onChange={(e) => setUserInfo((prev) => ({ ...prev, email: e.target.value }))}
                  className="w-full border border-gray-300 p-2 rounded"
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Phone Number</label>
                <input
                  type="text"
                  value={userInfo.phone}
                  onChange={(e) => setUserInfo((prev) => ({ ...prev, phone: e.target.value }))}
                  className="w-full border border-gray-300 p-2 rounded"
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Gender</label>
                <select
                  value={userInfo.gender}
                  onChange={(e) => setUserInfo((prev) => ({ ...prev, gender: e.target.value }))}
                  className="w-full border border-gray-300 p-2 rounded"
                >
                  <option value="Select" disabled>Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Address</label>
                <input
                  type="text"
                  value={userInfo.address}
                  onChange={(e) => setUserInfo((prev) => ({ ...prev, address: e.target.value }))}
                  className="w-full border border-gray-300 p-2 rounded"
                />
              </div>
              <div className="col-span-2 flex justify-end">
                <button onClick={handleSave} className="bg-blue-500 text-white px-4 py-2 rounded">
                  Save Changes
                </button>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex justify-between items-center border-b py-2">
                <div>
                  <h3 className="font-semibold">Change Password</h3>
                  <p>Update your password</p>
                </div>
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="text-blue-500 hover:underline"
                >
                  Change Password
                </button>
              </div>
            </div>
          </div>
          {showPasswordModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-xl font-semibold mb-4">Change Password</h2>
                <input
                  type="password"
                  name="currentPassword"
                  placeholder="Current Password"
                  value={passwords.currentPassword}
                  onChange={handlePasswordChange}
                  className="w-full border border-gray-300 p-2 rounded mb-4"
                />
                <input
                  type="password"
                  name="newPassword"
                  placeholder="New Password"
                  value={passwords.newPassword}
                  onChange={handlePasswordChange}
                  className="w-full border border-gray-300 p-2 rounded mb-4"
                />
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm New Password"
                  value={passwords.confirmPassword}
                  onChange={handlePasswordChange}
                  className="w-full border border-gray-300 p-2 rounded mb-4"
                />
                <button onClick={handlePasswordSave} className="bg-blue-500 text-white px-4 py-2 rounded mr-2">
                  Save
                </button>
                <button onClick={closeModal} className="bg-gray-300 text-black px-4 py-2 rounded">
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminInfoSetting;
