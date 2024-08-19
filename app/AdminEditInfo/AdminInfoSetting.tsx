"use client";
import AdminSideBar from '../../components/AdminSidebar';
import Header from '../../components/Header';
import React, { useState, useEffect, useCallback, FormEvent, ChangeEvent } from 'react';
import { AdminInfo } from '../../types/types';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import noImage from '../../assets/no-user-image.png';
import { FaCamera } from 'react-icons/fa';

const initialAdminInfo: AdminInfo = {
  email: '',
  address: '',
  firstName: '',
  lastName: '',
  phone: '',
  gender: '',
  image: '',
  username: '',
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
  const [errorMessages, setErrorMessages] = useState<{ [key: string]: string }>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [imagePreview, setImagePreview] = useState<string | ArrayBuffer | null>(null);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserInfo({
        email: localStorage.getItem('user_email') || '',
        address: localStorage.getItem('user_address') || '',
        firstName: localStorage.getItem('user_firstName') || '',
        lastName: localStorage.getItem('user_lastName') || '',
        phone: localStorage.getItem('user_contactNo') || '',
        gender: localStorage.getItem('user_gender') || '',
        username: localStorage.getItem("user_username") || "",
        image: (localStorage.getItem('user_image_url')) || noImage.src,
      });
    }
  }, []);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    if (!userInfo.firstName) {
      newErrors.firstName = 'First Name is required.';
      isValid = false;

    }

    if (!userInfo.lastName) {
      newErrors.lastName = 'Last Name is required.';
      isValid = false;

    }

    // Validate contact number
    if (!userInfo.phone) {
      newErrors.phone = 'Phone number is required.';
      isValid = false;

    }

    // Validate username
    if (!userInfo.username) {
      newErrors.username = 'Username is required.';
      isValid = false;

    }

    // Validate email
    if (!userInfo.email) {
      newErrors.email = 'Email is required.';
      isValid = false;

    }

    // Validate image if necessary
    // Handle image validation
    const existingImageUrl = typeof window !== "undefined" && localStorage.getItem("user_image_url");

    if (image) {
      // Check if the new image exceeds the size limit
      if (image.size > 5 * 1024 * 1024) {
        newErrors.image = 'Image size must be less than 5MB.';
        isValid = false;

      }
    } else if (!existingImageUrl) {
      // No new image provided and no existing image URL in localStorage
      newErrors.image = 'Please select an image to upload.';
      isValid = false;
    } else {
      // Use existing image URL from localStorage if no new image is provided
      userInfo.image = existingImageUrl;
    }

    setErrorMessages(newErrors);
    return isValid;
  };

  const validatePasswordFields = () => {
    const newErrors: { [key: string]: string } = {};

    // Check if Current Password is provided
    if (!passwords.currentPassword) {
      newErrors.currentpassword = 'Current Password is required.';
    }

    // Check if New Password is provided
    if (!passwords.newPassword) {
      newErrors.newpassword = 'New Password is required.';
    } else {
      // Check New Password length
      if (passwords.newPassword.length < 8) {
        newErrors.newpassword = 'Password must be at least 8 characters long.';
      }

      // Check New Password pattern
      const passwordPattern = /^(?=.*[a-zA-Z]{4,})(?=.*\d{3,})(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordPattern.test(passwords.newPassword)) {
        newErrors.newpassword = 'Password must contain at least 4 letters, 3 numbers, and 1 special character.';
      }
    }

    // Check if Confirm Password is provided and matches New Password
    if (!passwords.confirmPassword) {
      newErrors.confirmpassword = 'Confirm Password is required.';
    } else if (passwords.newPassword !== passwords.confirmPassword) {
      newErrors.confirmpassword = 'Passwords do not match.';
    } else {
      // Check Confirm Password pattern
      const passwordPattern = /^(?=.*[a-zA-Z]{4,})(?=.*\d{3,})(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordPattern.test(passwords.confirmPassword)) {
        newErrors.confirmpassword = 'Confirm Password must match the required pattern.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate form and password fields
    if (validateForm()) {
      const formData = new FormData();
      formData.append('first_name', userInfo.firstName || "");
      formData.append('last_name', userInfo.lastName || "");
      formData.append('email', userInfo.email || "");
      formData.append('contact_no', userInfo.phone.toString());
      formData.append('username', userInfo.username || "");

      // Handle image file if it exists
      if (image) {
        formData.append('user_image', userInfo.image || "");
      }

      if (typeof window !== "undefined") {

        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/edit-profile/user/${localStorage.getItem("login_user_id")}/`, {
            method: 'PUT',
            body: formData,
          });

          if (response.ok) {
            const result = await response.json();
            userInfo.image = result.image_url;

            localStorage.setItem("user_fullname", `${userInfo.firstName} ${userInfo.lastName}`);
            localStorage.setItem("user_email", userInfo.email);
            localStorage.setItem("user_contactNo", userInfo.phone);
            localStorage.setItem("user_address", userInfo.address || "");
            localStorage.setItem("user_gender", userInfo.gender || "");
            localStorage.setItem("user_image_url", userInfo.image || "");
            toast.success("Profile updated successfully", {
              position: "top-center",
              autoClose: 5000,
            });
            window.location.reload();
          } else {
            toast.error("Error updating profile. Please try again later", {
              position: "top-center",
              autoClose: 5000,
            });
          }
        } catch (error) {
          toast.error("Error updating profile. Please check your internet connection", {
            position: "top-center",
            autoClose: 5000,
          });
        }
      }
    } else {
      alert("form is not validated");
      alert(
        `First Name: ${userInfo.firstName || "N/A"}\n` +
        `Last Name: ${userInfo.lastName || "N/A"}\n` +
        `Email: ${userInfo.email || "N/A"}\n` +
        `Contact No: ${userInfo.phone.toString() || "N/A"}\n` +
        `Username: ${userInfo.username || "N/A"}\n` +
        `User Image: ${userInfo.image || "N/A"}`
      );
    }


  };

  const closeModal = useCallback(() => {
    setErrors({});
    setShowPasswordModal(false);
  }, []);


  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // Update the passwords state
    setPasswords(prev => ({ ...prev, [name]: value }));

    // Clear or set errors for the specific field being edited
    setErrors(prev => {
      const newErrors = { ...prev };

      if (name === 'currentPassword') {
        if (value.length < 8 || value.length > 15) {
          newErrors.currentpassword = 'Current password must be between 8 and 15 characters long.';
        } else {
          delete newErrors.currentpassword;
        }
      }

      if (name === 'newPassword') {
        if (value.length < 8 || value.length > 15) {
          newErrors.newpassword = 'New password must be between 8 and 15 characters long.';
        } else {
          delete newErrors.newpassword;
        }

        // Also clear confirm password error if the new password is edited
        if (passwords.confirmPassword && value !== passwords.confirmPassword) {
          newErrors.confirmpassword = 'Passwords do not match.';
        } else if (passwords.confirmPassword) {
          delete newErrors.confirmpassword;
        }
      }

      if (name === 'confirmPassword') {
        if (value !== passwords.newPassword) {
          newErrors.confirmpassword = 'Passwords do not match.';
        } else {
          delete newErrors.confirmpassword;
        }
      }

      return newErrors;
    });
  };

  const changePassword = useCallback(async () => {
    const adminID = Number(typeof window !== "undefined" && localStorage.getItem("login_user_id"));
    if (typeof window !== "undefined") {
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
          toast.success("Password updated successfully", {
            position: "top-center",
            autoClose: 5000,
          });
          closeModal();
        } else {
          toast.error("Error updating password. Please try again later", {
            position: "top-center",
            autoClose: 5000,
          });
        }
      } catch (error) {
        toast.success("Error reseting password. Please check your internet connection", {
          position: "top-center",
          autoClose: 5000,
        });
      }
    }
  }, [passwords, closeModal]);

  const handlePasswordSave = useCallback(() => {
    if (!validatePasswordFields()) return;
    changePassword();
  }, [changePassword]);
  const handleImageChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size <= 5 * 1024 * 1024) {  // Check file size
        setImage(file);

        // Create a preview of the image
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);

        setErrors(prev => ({ ...prev, image: '' })); // Clear previous image errors
      } else {
        setErrors(prev => ({ ...prev, image: 'Image size must be less than 5MB.' }));
      }
    }
  }, []);


  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <div className="sticky top-0 h-screen">
        <AdminSideBar />
      </div>
      <div className="flex flex-col w-full">
        <Header pageName='Edit Profile' />
        <div className="min-h-screen bg-gray-100 p-4">
          <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-4">Admin Information</h1>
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
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">First Name</label>
                  <input
                    type="text"
                    value={userInfo.firstName}
                    onChange={(e) => {
                      const value = e.target.value;
                      const valid = /^[A-Za-z]{1,10}$/.test(value);
                      if (valid) {
                        setUserInfo((prev) => ({ ...prev, firstName: value }));
                        setErrorMessages((prev) => ({ ...prev, firstName: "" }));
                      } else {
                        setErrorMessages((prev) => ({
                          ...prev,
                          firstName: "First name must contain only alphabets and be up to 10 characters long.",
                        }));
                      }
                    }}
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                  {errorMessages.firstName && <p className="text-red-500 mt-2">{errorMessages.firstName}</p>}
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={userInfo.lastName}
                    onChange={(e) => {
                      const value = e.target.value;
                      const valid = /^[A-Za-z]{1,10}$/.test(value);
                      if (valid) {
                        setUserInfo((prev) => ({ ...prev, lastName: value }));
                        setErrorMessages((prev) => ({ ...prev, lastName: "" }));
                      } else {
                        setErrorMessages((prev) => ({
                          ...prev,
                          lastName: "Last name must contain only alphabets and be up to 10 characters long.",
                        }));
                      }
                    }}
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                  {errorMessages.lastName && <p className="text-red-500 mt-2">{errorMessages.lastName}</p>}
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={userInfo.email}
                    onChange={(e) => {
                      const value = e.target.value;
                      const valid = /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(value);
                      if (valid && value.length <= 25) {
                        setUserInfo((prev) => ({ ...prev, email: value }));
                        setErrorMessages((prev) => ({ ...prev, email: "" }));
                      } else {
                        setErrorMessages((prev) => ({
                          ...prev,
                          email: "Email must be a valid Gmail address and up to 25 characters long.",
                        }));
                      }
                    }}
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                  {errorMessages.email && <p className="text-red-500 mt-2">{errorMessages.email}</p>}
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="number"
                    value={userInfo.phone}
                    onChange={(e) => {
                      const value = e.target.value;
                      const valid = /^\d{10,11}$/.test(value);
                      if (valid) {
                        setUserInfo((prev) => ({ ...prev, phone: value }));
                        setErrorMessages((prev) => ({ ...prev, phone: "" }));
                      } else {
                        setErrorMessages((prev) => ({
                          ...prev,
                          phone: "Phone number must contain only numbers and be 10-11 digits long.",
                        }));
                      }
                    }}
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                  {errorMessages.phone && <p className="text-red-500 mt-2">{errorMessages.phone}</p>}
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Username</label>
                  <input
                    type="text"
                    value={userInfo.username}
                    onChange={(e) => {
                      const value = e.target.value;
                      const valid = /^[A-Za-z0-9]{1,15}$/.test(value);
                      if (valid) {
                        setUserInfo((prev) => ({ ...prev, username: value }));
                        setErrorMessages((prev) => ({ ...prev, username: "" }));
                      } else {
                        setErrorMessages((prev) => ({
                          ...prev,
                          username: "Username must be alphanumeric and up to 15 characters long.",
                        }));
                      }
                    }}
                    className="w-full border border-gray-300 p-2 rounded"
                  />
                  {errorMessages.username && <p className="text-red-500 mt-2">{errorMessages.username}</p>}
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
                  {errors.gender && (
                    <div className="text-red-500 text-sm mt-1">{errors.gender}</div>
                  )}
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
                  {errors.currentpassword && (
                    <div className="text-red-500 text-sm mt-1">{errors.currentpassword}</div>
                  )}
                  <input
                    type="password"
                    name="currentPassword"
                    placeholder="Current Password"
                    value={passwords.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full border border-gray-300 p-2 rounded mb-4"
                  />

                  {errors.newpassword && (
                    <div className="text-red-500 text-sm mt-1">{errors.newpassword}</div>
                  )}
                  <input
                    type="password"
                    name="newPassword"
                    placeholder="New Password"
                    value={passwords.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full border border-gray-300 p-2 rounded mb-4"
                  />

                  {errors.confirmpassword && (
                    <div className="text-red-500 text-sm mt-1">{errors.confirmpassword}</div>
                  )}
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
                  {errorMessages.general && (
                    <p className="text-red-500 mt-4">{errorMessages.general}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <ToastContainer position="top-center" autoClose={5000} />
    </div>
  );
};

export default AdminInfoSetting;
