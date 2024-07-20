"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import React, { useState, useEffect, useCallback, FormEvent, ChangeEvent } from 'react';
import { FarmOwner } from '../../types/types';

const EditProfile: React.FC = () => {
  const [userInfo, setUserInfo] = useState<FarmOwner>({
    email: '',
    username: '',
    firstName: '',
    lastName: '',
    phone: 0,
    image: 'null',
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserInfo({
        email: localStorage.getItem('registered_user_email') || '',
        username: localStorage.getItem('registered_user_username') || '',
        firstName: localStorage.getItem('registered_user_first_name') || '',
        lastName: localStorage.getItem('registered_user_last_name') || '',
        phone: localStorage.getItem('registered_user_contactNo') ? Number(localStorage.getItem('registered_user_contactNo')) : 0,
        image: 'null',
      });
    }
  }, []);

  const [showPasswordModal, setShowPasswordModal] = useState<boolean>(false);
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [image, setImage] = useState<File | null>(null);

  const handleSave = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (image) {
      // Handle image upload here if necessary
    }
    await EditProfile(userInfo);
  }, [userInfo, image]);

  const closeModal = useCallback(() => {
    setShowPasswordModal(false);
  }, []);

  const handlePasswordChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
  }, []);

  const changePassword = async () => {
    const farmerID = Number(localStorage.getItem("registered_user_id"));
    try {
      const requestBody = {
        current_password: passwords.currentPassword,
        new_password: passwords.newPassword,
        confirm_password: passwords.confirmPassword,
      };
      console.log('Request URL:', `http://127.0.0.1:8000/change-password/${farmerID}/`);
      console.log('Request Body:', JSON.stringify(requestBody));

      const response = await fetch(`http://127.0.0.1:8000/change-password/${farmerID}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const responseText = await response.text();
      console.log('Response Status:', response.status);
      console.log('Response Body:', responseText);

      if (response.ok) {
        const data = JSON.parse(responseText);
        console.log('Farmer Password Changed successfully:', data);

        localStorage.setItem('registered_user_password', data.password);
        alert("Password changed successfully");

        // Close the modal after successful password change
        closeModal();
      } else {
        setErrorMessage(`Error ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      setErrorMessage('Fetch error: ' + (error as Error).message);
    }
  };

  const handlePasswordSave = useCallback(() => {
    // Call changePassword when Save button is clicked
    changePassword();
  }, [passwords]);

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
      setUserInfo((prev) => ({ ...prev, image: URL.createObjectURL(e.target.files![0]) }));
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
            <form onSubmit={handleSave} encType="multipart/form-data">
              <div className="flex flex-col items-center">
                <div className="relative">
                  {userInfo.image ? (
                    <img src={userInfo.image} alt="Profile" className="w-32 h-32 rounded-full object-cover" />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center text-4xl text-gray-700">
                      {localStorage.getItem("registered_user_first_name")!.charAt(0)}{localStorage.getItem("registered_user_last_name")!.charAt(0)}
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
                    value={userInfo.phone.toString()}
                    onChange={(e) => setUserInfo((prev) => ({ ...prev, phone: Number(e.target.value) }))}
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Username</label>
                  <input
                    type="text"
                    value={userInfo.username}
                    onChange={(e) => setUserInfo((prev) => ({ ...prev, username: e.target.value }))}
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Gender</label>
                  <select
                    value={userInfo.gender || "Select"}
                    onChange={(e) => setUserInfo((prev) => ({ ...prev, gender: e.target.value }))}
                    className="w-full border border-gray-300 p-2 rounded"
                  >
                    <option value="Select" disabled>Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div className="col-span-2 flex justify-end">
                  <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
                    Save Changes
                  </button>
                </div>
              </div>
              {errorMessage && (
                <div className="mt-4 text-red-500">
                  {errorMessage}
                </div>
              )}
            </form>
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

export default EditProfile;
