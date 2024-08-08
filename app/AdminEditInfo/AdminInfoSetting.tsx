"use client";
import AdminSideBar from '../../components/AdminSidebar';
import Header from '../../components/Header';
import React, { useState, useEffect, useCallback, FormEvent, ChangeEvent } from 'react';
import { AdminInfo } from '../../types/types';
import { toast } from 'react-toastify';
import noImage from '../../assets/no-image.png';

const initialAdminInfo: AdminInfo = {
  email: '',
  address: '',
  firstName: '',
  lastName: '',
  phone: '',
  gender: '',
  image: '',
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
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserInfo({
        email: localStorage.getItem('user_email') || '',
        address: localStorage.getItem('user_address') || '',
        firstName: localStorage.getItem('user_firstName') || '',
        lastName: localStorage.getItem('user_lastName') || '',
        phone: localStorage.getItem('user_contactNo') || '',
        gender: localStorage.getItem('user_gender') || '',
        username:localStorage.getItem("user_username") || "",
        image: ((process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL || "") + localStorage.getItem('user_image')) || noImage.src,
      });
    }
  }, []);

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert("Save method is called");
    alert(`Admin first name: ${userInfo.firstName}\nAdmin last name: ${userInfo.lastName}\nAdmin email: ${userInfo.email}\nAdmin phone: ${userInfo.phone}\nAdmin username: ${userInfo.username}\nAdmin image: ${userInfo.image}\nAdmin Image: ${userInfo.image}`);
    
    const formData = new FormData();
    formData.append('first_name', userInfo.firstName || "");
    formData.append('last_name', userInfo.lastName || "");
    formData.append('email', userInfo.email);
    formData.append('contact_no', userInfo.phone.toString());
    formData.append('username', userInfo.username || "");
    
    // Handle image file if it exists
    if (image) {
      formData.append('user_image', image);
    }
    alert("Sending response");
   if(typeof window !== "undefined"){
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/edit-profile/user/${localStorage.getItem("login_user_id")}/`, {
        method: 'PUT',
        body: formData,
      });
      alert("response sent");
      if (response.ok) {
        alert("response reveived");
        const result = await response.json();
        userInfo.image = result.image_url;
        alert('Profile updated successfully: ' + result.image_url);
        toast.success("Profile updated successfully", {
          position: "top-center",
          autoClose: 5000,
        });
        localStorage.setItem("user_fullname", `${userInfo.firstName} ${userInfo.lastName}`);
        localStorage.setItem("user_email", userInfo.email);
        localStorage.setItem("user_contactNo", userInfo.phone);
        localStorage.setItem("user_address", userInfo.address || "");
        localStorage.setItem("user_gender", userInfo.gender || "");
        localStorage.setItem("user_image", userInfo.image || "");
      } else {
        alert("Error updating profile: " + response.status);
        const errorText = await response.text();
        alert("Error updating profile: " + response.status);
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
    const adminID = Number(typeof window !== "undefined" && localStorage.getItem("login_user_id"));
   if(typeof window !== "undefined"){
    try {
      const requestBody = {
        current_password: passwords.currentPassword,
        new_password: passwords.newPassword,
        confirm_password: passwords.confirmPassword,
      };
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/change-password/${adminID}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('registered_user_password', data.password);
        alert("Password changed successfully");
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
      <AdminSideBar />
      <div className="flex flex-col w-full">
        <Header />
        <div className="min-h-screen bg-gray-100 p-4">
          <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-4">Admin Information</h1>
            <form onSubmit={handleSave} encType="multipart/form-data">
              <div className="flex flex-col items-center">
                <div className="relative">
                  {userInfo.image ? (
                    <img src={userInfo.image as string} alt={userInfo.fullName} className="w-32 h-32 rounded-full object-cover" />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center text-4xl text-gray-700">
                      {userInfo.firstName!}{userInfo.lastName!}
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
                    type="number"
                    value={userInfo.phone}
                    onChange={(e) => setUserInfo((prev) => ({ ...prev, phone: e.target.value }))}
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
                    value={userInfo.gender}
                    onChange={(e) => setUserInfo((prev) => ({ ...prev, gender: e.target.value }))}
                    className="w-full border border-gray-300 p-2 rounded"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="bg-blue-500 text-white py-2 px-4 rounded mt-6"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setShowPasswordModal(true)}
                className="bg-green-500 text-white py-2 px-4 rounded mt-6 ml-4"
              >
                Change Password
              </button>
            </form>
            {/* Password Modal */}
            {showPasswordModal && (
              <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
                <div className="bg-white p-6 rounded shadow-md w-96">
                  <h2 className="text-xl font-bold mb-4">Change Password</h2>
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
                  <button
                    onClick={handlePasswordSave}
                    className="bg-blue-500 text-white py-2 px-4 rounded"
                  >
                    Save New Password
                  </button>
                  <button
                    onClick={closeModal}
                    className="bg-gray-500 text-white py-2 px-4 rounded ml-4"
                  >
                    Close
                  </button>
                  {errorMessage && (
                    <p className="text-red-500 mt-4">{errorMessage}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminInfoSetting;
