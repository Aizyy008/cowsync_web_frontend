"use client";
import React, { useState, useEffect, useCallback, FormEvent, ChangeEvent } from 'react';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { FarmOwner } from '../../types/types';
import noImage from '../../assets/no-user-image.png';
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';
import { FaCamera } from 'react-icons/fa';
import Image from 'next/image';

const EditProfile: React.FC = () => {
  const [userInfo, setUserInfo] = useState<FarmOwner>({
    email: '',
    username: '',
    firstName: '',
    lastName: '',
    phone: '',
    image: '',
  });

  const [isMounted, setIsMounted] = useState(false); // Added state to track mounting
  const [errorMessages, setErrorMessages] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    setIsMounted(true); // Set the mounted state to true once the component mounts
    if (typeof window !== 'undefined') {
      setUserInfo({
        email: localStorage.getItem('user_email') || '',
        username: localStorage.getItem('user_username') || '',
        firstName: localStorage.getItem('user_firstName') || '',
        lastName: localStorage.getItem('user_lastName') || '',
        phone: localStorage.getItem('user_contactNo') ? Number(localStorage.getItem('user_contactNo')) : 0,
        image: (localStorage.getItem('user_image_url')) || noImage.src
      });
    }
  }, []);

  const [showPasswordModal, setShowPasswordModal] = useState<boolean>(false);
  const [imagePreview, setImagePreview] = useState<string | ArrayBuffer | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [image, setImage] = useState<File | null>(null);

  const validateFields = () => {
    const newErrors: { [key: string]: string } = {};
    if (!userInfo.firstName) newErrors.firstName = 'First Name is required.';
    if (!userInfo.lastName) newErrors.lastName = 'Last Name is required.';
    if (!userInfo.email) newErrors.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(userInfo.email)) newErrors.email = 'Email is invalid.';
    if (!userInfo.phone) newErrors.phone = 'Phone number is required.';
    if (!userInfo.username) newErrors.username = 'Username is required.';
    if (image && image.size > 10 * 1024 * 1024) newErrors.image = 'Image size must be less than 10MB.';
    if (!userInfo.gender) newErrors.gender = 'Gender is required.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const validatePasswordFields = () => {
    const newErrors: { [key: string]: string } = {};

    // Check if Current Password is provided
    if (!passwords.currentPassword) newErrors.currentpassword = 'Current Password is required.';

    // Check if New Password is provided
    if (!passwords.newPassword) newErrors.newpassword = 'New Password is required.';
    else {
      // Check New Password length
      if (passwords.newPassword.length < 8) newErrors.newpassword = 'Password must be at least 8 characters long.';

      // Check New Password pattern
      const passwordPattern = /^(?=.*[a-zA-Z]{4,})(?=.*\d{3,})(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordPattern.test(passwords.newPassword)) {
        newErrors.newpassword = 'Password must contain at least 4 letters, 3 numbers, and 1 special character.';
      }
    }
    const passwordPattern = /^(?=.*[a-zA-Z]{4,})(?=.*\d{3,})(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    // Check if Confirm Password is provided and matches New Password
    if (!passwords.confirmPassword) newErrors.confirmpassword = 'Confirm Password is required.';
    else if (passwords.newPassword !== passwords.confirmPassword) newErrors.confirmpassword = 'Passwords do not match.';

    else if (!passwordPattern.test(passwords.confirmPassword)) {
      newErrors.confirmpassword = 'Confirm Password must match the required pattern.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateFields()) {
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


      if (typeof window !== "undefined") {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/edit-profile/user/${localStorage.getItem("login_user_id")}/`, {
            method: 'PUT',
            body: formData,
          });


          if (response.ok) {
            const result = await response.json();

            // Update localStorage and local state with the new image URL
            setUserInfo(prevState => ({
              ...prevState,
              image: result.image_url
            }));
            localStorage.setItem("user_fullname", userInfo.firstName + " " + userInfo.lastName);
            localStorage.setItem("user_username", userInfo.username || "");
            localStorage.setItem("user_email", userInfo.email);
            localStorage.setItem("user_contactNo", userInfo.phone.toString());
            localStorage.setItem("user_firstName", userInfo.firstName || "");
            localStorage.setItem("user_lastName", userInfo.lastName || "");
            localStorage.setItem("user_image", result.image_url || "");
            localStorage.setItem("user_image_url", result.image_url || ""); // Store the new image URL in localStorage
            toast.dismiss();
            toast.success("Profile updated successfully", {
            });
            window.location.reload();


          } else {
            const errorText = await response.text();
            alert("response is not ok: " + response.status);
            toast.dismiss();
            toast.error("Error updating profile", {
            });
          }
        } catch (error) {
          console.error('Fetch error:', error);
          toast.dismiss();
          toast.error("Error updating profile", {

          });
        }
      }
    };

  };

  const closeModal = useCallback(() => {
    setShowPasswordModal(false);
    setErrors({});
  }, []);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
  
    // Update the passwords state
    setPasswords(prev => ({ ...prev, [name]: value }));
  
    // Validate passwords
    setErrors(prev => {
      const newErrors = { ...prev };
  
      if (name === 'currentPassword') {
        delete newErrors.currentpassword;
      }
  
      if (name === 'newPassword') {
        delete newErrors.newpassword;
  
        // Validate new password
        if (value.length < 8 || value.length > 15) {
          newErrors.newpassword = 'Password must be between 8 and 15 characters.';
        } else if (!/^[\w!@#$%^&*()_+=-]+$/.test(value)) {
          newErrors.newpassword = 'Password contains invalid characters.';
        } else {
          delete newErrors.newpassword;
        }
  
        // Check if the confirm password matches
        if (passwords.confirmPassword && value !== passwords.confirmPassword) {
          newErrors.confirmpassword = 'Passwords do not match.';
        } else {
          delete newErrors.confirmpassword;
        }
      }
  
      if (name === 'confirmPassword') {
        delete newErrors.confirmpassword;
  
        // Validate confirm password
        if (value.length < 8 || value.length > 15) {
          newErrors.confirmpassword = 'Password must be between 8 and 15 characters.';
        } else if (passwords.newPassword !== value) {
          newErrors.confirmpassword = 'Passwords do not match.';
        } else {
          delete newErrors.confirmpassword;
        }
      }
  
      return newErrors;
    });
  };
  


  const changePassword = useCallback(async () => {
    if (typeof window !== 'undefined') {
      const farmerID = Number(localStorage.getItem("login_user_id"));
      try {
        const requestBody = {
          current_password: passwords.currentPassword,
          new_password: passwords.newPassword,
          confirm_password: passwords.confirmPassword,
        };

        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/change-password/${farmerID}/`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        });

        const responseText = await response.text();

        if (response.ok) {
          const data = JSON.parse(responseText);
          toast.dismiss();
          toast.success('Password Changed successfully', {
          });

          localStorage.setItem('registered_user_password', data.password);

          // Close the modal after successful password change
          closeModal();
        } else {
          setTimeout(() => {
          toast.dismiss();
          toast.error("Error updating password. Please try again later", {
          });
          window.location.reload();
          }, 1000);
        }
      } catch (error) {
        setTimeout(() => {
        toast.dismiss();
        toast.success("Error reseting password. Please check your internet connection", {
        });
        window.location.reload();
          }, 1000);
      }
    }
  }, [passwords, closeModal]);


  const handlePasswordSave = useCallback(() => {
    if (!validatePasswordFields()) return;
    // Call changePassword when Save button is clicked
    changePassword();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [changePassword]);

  const handleImageChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size <= 10 * 1024 * 1024) {  // Check file size
        setImage(file);

        // Create a preview of the image
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);

        setErrors(prev => ({ ...prev, image: '' })); // Clear previous image errors
      } else {
        setErrors(prev => ({ ...prev, image: 'Image size must be less than 10MB.' }));
      }
    }
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <div className="sticky top-0 h-screen">
        <Sidebar />
      </div>
      <div className="flex flex-col w-full">
        <Header pageName='Edit Profile'/>
        <div className="min-h-screen bg-gray-100 p-4">
          <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-4">Personal Information</h1>
            <form onSubmit={handleSave} encType="multipart/form-data">
              <div className="flex flex-col items-center">
              <div className="relative">
                  {imagePreview ? (
                   <img
                   src={imagePreview as string || noImage.src}
                   alt="User Preview"
                   className="w-32 h-32 rounded-full object-cover"
                 />


                  ) : (
                    <img
                      src={userInfo.image || noImage.src}
                      alt="User"
                      className="w-32 h-32 rounded-full object-cover"
                    />

                  )}
                  <label
                    htmlFor="imageUpload"
                    className="absolute bottom-2 right-2 bg-gray-800 p-2 rounded-full cursor-pointer"
                  >
                    <FaCamera className="text-white" />
                    <input
                      type="file"
                      id="imageUpload"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>



                </div>
                {errors.image && (
                  <div className="text-red-500 text-sm mt-1">{errors.image}</div>
                )}
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">First Name</label>
                  <input
                    type="text"
                    value={userInfo.firstName}
                    onChange={(e) => {
                      const value = e.target.value;
                      setUserInfo((prev) => ({ ...prev, firstName: value }));
                      const valid = /^[A-Za-z\s]{1,20}$/.test(value); // Updated validation
                      if (valid) {
                        setErrorMessages((prev) => ({ ...prev, firstName: "" }));
                      } else {
                        setErrorMessages((prev) => ({
                          ...prev,
                          firstName: "First name must contain only alphabets and spaces, up to 20 characters long.",
                        }));
                      }
                    }}
                    maxLength={25}
              minLength={3}
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                  {errors.firstName && (
                    <div className="text-red-500 text-sm mt-1">{errors.firstName}</div>
                  )}
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={userInfo.lastName}
                    onChange={(e) => {
                      const value = e.target.value;
                      setUserInfo((prev) => ({ ...prev, lastName: value }));
                      const valid = /^[A-Za-z\s]{1,20}$/.test(value); // Updated validation
                      if (valid) {
                        setErrorMessages((prev) => ({ ...prev, lastName: "" }));
                      } else {
                        setErrorMessages((prev) => ({
                          ...prev,
                          lastName: "Last name must contain only alphabets and spaces, up to 20 characters long.",
                        }));
                      }
                    }}
                    maxLength={25}
              minLength={3}
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                  {errors.lastName && (
                    <div className="text-red-500 text-sm mt-1">{errors.lastName}</div>
                  )}
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={userInfo.email}
                    onChange={(e) => {
                      const value = e.target.value;
                      setUserInfo((prev) => ({ ...prev, email: value }));
                      const valid = /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value); // Updated validation
                      if (valid && value.length <= 25) {
                        setErrorMessages((prev) => ({ ...prev, email: "" }));
                      } else {
                        setErrorMessages((prev) => ({
                          ...prev,
                          email: "Email must be valid and up to 25 characters long.",
                        }));
                      }
                    }}
                    maxLength={25}
             
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                  {errors.email && (
                    <div className="text-red-500 text-sm mt-1">{errors.email}</div>
                  )}
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="Number"
                    value={userInfo.phone.toString()}
                    onChange={(e) => {
                      const value = e.target.value;

                      setUserInfo((prev) => ({ ...prev, phone: value }));
                      const valid = /^\d{10,15}$/.test(value); // Updated validation
                      if (valid) {
                        setErrorMessages((prev) => ({ ...prev, phone: "" }));
                      } else {
                        setErrorMessages((prev) => ({
                          ...prev,
                          phone: "Phone number must be 10 to 15 digits long.",
                        }));
                      }
                    }}
                    maxLength={15}
              minLength={10}
                    className="w-full border border-gray-300 p-2 rounded"
                  />

                  {errors.phone && (
                    <div className="text-red-500 text-sm mt-1">{errors.phone}</div>
                  )}
                </div>

                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Username</label>
                  <input
                    type="text"
                    value={userInfo.username}
                    onChange={(e) => {
                      const value = e.target.value;
                      setUserInfo((prev) => ({ ...prev, username: value }));
                      const valid = /^[A-Za-z][A-Za-z0-9._-]*$/.test(value) && value.length >= 5 && value.length <= 25; // Updated validation
                      if (valid) {
                        setErrorMessages((prev) => ({ ...prev, username: "" }));
                      } else {
                        setErrorMessages((prev) => ({
                          ...prev,
                          username: "Username must start with a letter, be alphanumeric (with ., _, -), and 5 to 25 characters long.",
                        }));
                      }
                    }}
                    maxLength={25}
              minLength={5}
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                  {errors.username && (
                    <div className="text-red-500 text-sm mt-1">{errors.username}</div>
                  )}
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
                  {errors.gender && (
                    <div className="text-red-500 text-sm mt-1">{errors.gender}</div>
                  )}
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
                   className="bg-green-500 text-white py-2 px-4 rounded mt-6 ml-4"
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
              {errors.currentpassword && (
                <div className="text-red-500 text-sm mt-1">{errors.currentpassword}</div>
              )}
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
              {errors.newpassword && (
                <div className="text-red-500 text-sm mt-1">{errors.newpassword}</div>
              )}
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
              {errors.confirmpassword && (
                <div className="text-red-500 text-sm mt-1">{errors.confirmpassword}</div>
              )}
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
          </div>
        </div>
      )}

      <Toaster position="top-center"  />
    </div>
  );
};

export default EditProfile;
