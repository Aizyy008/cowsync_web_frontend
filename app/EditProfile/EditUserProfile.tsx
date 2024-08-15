"use client";
import React, { useState, useEffect, useCallback, FormEvent, ChangeEvent } from 'react';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { FarmOwner } from '../../types/types';
import noImage from '../../assets/no-image.png';
import { toast } from 'react-toastify';

const EditProfile: React.FC = () => {
  const [userInfo, setUserInfo] = useState<FarmOwner>({
    email: '',
    username: '',
    firstName: '',
    lastName: '',
    phone: 0,
    image: '',
  });

  const [isMounted, setIsMounted] = useState(false); // Added state to track mounting
  useEffect(() => {
    setIsMounted(true); // Set the mounted state to true once the component mounts
    if (typeof window !== 'undefined') {
      setUserInfo({
        email: localStorage.getItem('user_email') || '',
        username: localStorage.getItem('user_username') || '',
        firstName: localStorage.getItem('user_firstName') || '',
        lastName: localStorage.getItem('user_lastName') || '',
        phone: localStorage.getItem('user_contactNo') ? Number(localStorage.getItem('user_contactNo')) : 0,
        image: ((process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL || "") + localStorage.getItem('user_image')) as string || " " || noImage.src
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

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert("save method is called");
  
    alert("User first name: " + userInfo.firstName + "\nUser Last name: " + userInfo.lastName + "\nUser username: " + userInfo.username + "\nUser contact No: " + userInfo.phone +
      "\nUser email: " + userInfo.email + "\nUser image: " + userInfo.image!
    );
  
    // Create a new FormData object
    const formData = new FormData();
  
    // Append fields to the FormData object
    formData.append('first_name', userInfo.firstName || "");
    formData.append('last_name', userInfo.lastName || "");
    formData.append('username', userInfo.username || "");
    formData.append('contact_no', userInfo.phone.toString());
    formData.append('email', userInfo.email);
  
    // Handle image file if it exists
    if (image) {
      formData.append('user_image', image);
    }
    
    alert("form data is appended");
  
    if (typeof window !== "undefined") {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/edit-profile/user/${localStorage.getItem("login_user_id")}/`, {
          method: 'PUT',
          body: formData,
        });
  
        alert("response is sent");
  
        if (response.ok) {
          const result = await response.json();
          alert("response is ok");
          alert('Profile updated successfully: ' + result.image_url);
  
          // Update localStorage and local state with the new image URL
          setUserInfo(prevState => ({
            ...prevState,
            image: result.image_url
          }));
  
          toast.success("Profile updated successfully", {
            position: "top-center",
            autoClose: 5000,
          });
  
          localStorage.setItem("user_fullname", userInfo.firstName + " " + userInfo.lastName);
          localStorage.setItem("user_username", userInfo.username || "");
          localStorage.setItem("user_email", userInfo.email);
          localStorage.setItem("user_contactNo", userInfo.phone.toString());
          localStorage.setItem("user_firstName", userInfo.firstName || "");
          localStorage.setItem("user_lastName", userInfo.lastName || "");
          localStorage.setItem("user_image", result.image_url || ""); // Store the new image URL in localStorage
  
        } else {
          const errorText = await response.text();
          alert("response is not ok: " + response.status);
          toast.error("Error updating profile", {
            position: "top-center",
            autoClose: 5000,
          });
        }
      } catch (error) {
        console.error('Fetch error:', error);
        toast.error("Error updating profile", {
          position: "top-center",
          autoClose: 5000,
        });
      }
    }
  };
  
  const closeModal = useCallback(() => {
    setShowPasswordModal(false);
  }, []);
  

  const handlePasswordChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
  }, []);

  const changePassword = useCallback(async () => {
   if(typeof window !== 'undefined'){
    const farmerID = Number(localStorage.getItem("farmer_id"));
    try {
      const requestBody = {
        current_password: passwords.currentPassword,
        new_password: passwords.newPassword,
        confirm_password: passwords.confirmPassword,
      };
      console.log('Request URL:', `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/change-password/${farmerID}/`);
      console.log('Request Body:', JSON.stringify(requestBody));

      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/change-password/${farmerID}/`, {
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
   }
  }, [passwords, closeModal]);

  const handlePasswordSave = useCallback(() => {
    // Call changePassword when Save button is clicked
    changePassword();
  }, [changePassword]);

  const handleImageChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      setUserInfo((prev) => ({
        ...prev,
        image: file.name, // Store only the file name
      }));
    }
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <Sidebar />
      <div className="flex flex-col w-full">
        <Header />
        <div className="min-h-screen bg-gray-100 p-4">
          <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-4">Personal Information</h1>
            <form onSubmit={handleSave} encType="multipart/form-data">
              <div className="flex flex-col items-center">
              <div className="relative">
                  {isMounted && userInfo.image ? (
                    <img src={userInfo.image as string} alt="Profile" className="w-32 h-32 rounded-full object-cover" />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center text-4xl text-gray-700">
                      {isMounted ? `${userInfo.firstName![0] || ''}${userInfo.lastName![0] || ''}` : ''}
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
        </div>
      </div>

      {showPasswordModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded shadow-lg w-1/3">
            <h2 className="text-xl font-semibold mb-4">Change Password</h2>
            <div>
              <label className="block text-gray-700 mb-2">Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={passwords.currentPassword}
                onChange={handlePasswordChange}
                className="w-full border border-gray-300 p-2 rounded mb-4"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">New Password</label>
              <input
                type="password"
                name="newPassword"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                className="w-full border border-gray-300 p-2 rounded mb-4"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={passwords.confirmPassword}
                onChange={handlePasswordChange}
                className="w-full border border-gray-300 p-2 rounded mb-4"
              />
            </div>
            <div className="flex justify-end space-x-4">
              <button
                onClick={closeModal}
                className="bg-gray-500 text-white px-4 py-2 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handlePasswordSave}
                className="bg-blue-500 text-white px-4 py-2 rounded"
              >
                Save
              </button>
            </div>
            {errorMessage && (
              <div className="mt-4 text-red-500">
                {errorMessage}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EditProfile;
