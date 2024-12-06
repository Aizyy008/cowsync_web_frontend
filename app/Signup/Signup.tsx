"use client";

import React, { useState, useEffect, ChangeEvent, FocusEvent, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import signUpPic from "../../assets/signuppic2.jpg";
import Logo from "../../assets/cowsyncLogo.png";
import { useRouter } from 'next/navigation';
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';



const Signup: React.FC = () => {

  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [first_name, setFirst_name] = useState("");
  const [last_name, setLast_name] = useState("");
  const [contact_no, setContactNo] = useState("");
  const [username, setUserName] = useState("");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});


  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleFirst_name = (event: ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    // Allow alphabetic characters and spaces
    const filteredValue = inputValue.replace(/[^A-Za-z\s]/g, '');
    setFirst_name(filteredValue);
    setErrors(prevErrors => ({ ...prevErrors, first_name: '' }));
  };
  
  const handleLast_name = (event: ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    // Allow alphabetic characters and spaces
    const filteredValue = inputValue.replace(/[^A-Za-z\s]/g, '');
    setLast_name(filteredValue);
    setErrors(prevErrors => ({ ...prevErrors, last_name: '' }));
  };
  

  const handleContactNo = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (value.length <= 15 && /^\d*$/.test(value)) {
      setContactNo(value);
    }
  };
  

  const handleUserName = (event: ChangeEvent<HTMLInputElement>) => {
    setUserName(event.target.value);
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
  };

  const handleConfirmPasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(event.target.value);
  };

  const submitFarmer = async (e: FormEvent<HTMLFormElement>) => {
    setLoading(true);
    e.preventDefault()
    const formData = {
      username: username,
      first_name: first_name,
      last_name: last_name,
      contact_no: contact_no,
      email: email ? email : "",
      role: "Farmer",
      place_name: "",
      place_location: "",
      password: password,
      confirm_password: confirmPassword,
    };
    setLoading(true);
    if (validateForm()) {

      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-farmer/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (response.ok) {
          // Handle successful signup response
          console.log(formData)
          console.log('Farmer Signup successful:', await response.json());
          // Redirect to the login page after successful signup
          window.location.replace("../Login");
        } else {
          // Handle signup error
          toast.dismiss();
          toast.error("Signup failed. Please try again")
        }
      } catch (error) {
        // Handle fetch error
        toast.dismiss();
        toast.error("Signup failed. Please check your internet connection");

      }
      
      setSubmitted(true); // Update submitted state
    } else {
      // Handle form validation errors
    }
  };
  const submitSignUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = {
      username: username,
      first_name: first_name,
      last_name: last_name,
      contact_no: contact_no,
      email: email ? email : "",
      role: "Farmer",
      place_name: "",
      place_location: "",
      password: password,
      confirm_password: confirmPassword,
    };

    if (validateForm()) {
      
     if(typeof window !== "undefined"){
      try {

        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/signup/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (response.ok) {
          // Handle successful signup response
          console.log(formData)
          const data = await response.json();

          localStorage.setItem('registered_user_id',data.id);
          localStorage.setItem('registered_user_username',data.username);
          localStorage.setItem('registered_user_first_name',data.first_name);
          localStorage.setItem('registered_user_last_name',data.last_name);
          localStorage.setItem('registered_user_role',data.role);
          localStorage.setItem('registered_user_email',data.email);
          localStorage.setItem('registered_user_contactNo',data.contact_no);
          localStorage.setItem('registered_user_password',data.password);
          localStorage.setItem('registered_user_confirm_password',data.confirm_password);


           // Show success toast message
           toast.dismiss();
           toast.success("Signup successful! Welcome aboard.");

           // Clear all fields
           setFirst_name("");
           setLast_name("");
           setContactNo("");
           setUserName("");
           setEmail("");
           setPassword("");
           setConfirmPassword("");
           
           // Optionally, redirect or perform other actions
           window.location.replace("../Login");
          // submitFarmer(e);
        } else {
          // Handle signup error
          toast.dismiss();
          toast.error("Signup failed. Username already taken")
        }
      } catch (error) {
        // Handle fetch error
        toast.dismiss();
        toast.error("Signup failed. Please check your internet connection");

      }
     }
      
      setSubmitted(true); // Update submitted state
    } else {
      // Handle form validation errors
    }
  };


  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;
  
    // Validate first name: allow up to 20 characters with alphabets and spaces
    if (!/^[A-Za-z\s]+$/.test(first_name) || first_name.length > 20) {
      newErrors.first_name = "First Name must contain only alphabets";
      isValid = false;
    }
  
    // Validate last name: allow up to 15 characters with alphabets and spaces
    if (!/^[A-Za-z\s]+$/.test(last_name) || last_name.length > 15) {
      newErrors.last_name = "Last Name must contain only alphabets";
      isValid = false;
    }
  
    // Validate contact number
    if (!/^\d{10,11}$/.test(contact_no)) {
      newErrors.contact_no = "Contact number must contain exactly 11 digits.";
      isValid = false;
    }
  
    // Validate username
    if (!/^[A-Za-z][A-Za-z0-9._-]*$/.test(username) || username.length < 5 || username.length > 25) {
      newErrors.username = "Username must start with an alphabet and between 5 to 25 characters.";
      isValid = false;
    }
  
    // Validate email
    if (!/^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) {
      newErrors.email = "Email must follow standard email format.";
      isValid = false;
    }
  
    // Validate passwords
    if (!/^(?=.*[A-Za-z]{4,})(?=.*\d{3,})(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/.test(password)) {
      newErrors.password = "Password must have 8 characters: 4 letters, 3 digits, 1 special.";
      isValid = false;
    }
  
    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
      isValid = false;
    }
  
    setErrors(newErrors);
    return isValid;
  };
  
  

  const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
    const name = e.target.name;
    setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
  };

  

  return (
    

    <div className="flex items-center justify-center h-screen relative">
      {/* Image */}
      <div className="absolute top-0 left-0 w-full h-full">
        <Image src={signUpPic} alt="signup banner" layout="fill" objectFit="cover" />
      </div>

      {/* Form */}
      <div className="z-10  bg-gray-300 bg-opacity-50 rounded-xl p-8 transition duration-500 ease-in-out hover:bg-gray-100  " style={{ height: 590 }}>
        <div className="text-center mb-8">
        <Link href='../'>
          <Image src={Logo} alt="logo" width={50} height={50} className="mx-auto" />
          </Link>
          <h2 className="font-bold text-2xl text-[#002D74] mt-2">Sign up</h2>
          <p className="text-sm text-[#002D74] mt-0.5 ">If you are already a member, easily log in</p>
        </div>

        <form onSubmit={submitSignUp} className="flex flex-col gap-4" encType="multipart/form-data">
          <div className="flex flex-row gap-3">
            <div className="w-full">
              {errors.first_name && <span className="text-red-500 text-xs absolute -mt-5 tracking-tighter">{errors.first_name}</span>}
              <input
                className={`p-1.5 w-full rounded-xl border ${errors.first_name ? 'border-red-500' : 'border-gray-300'} text-gray-800`}
                type="text"
                name="first_name"
                placeholder="First Name"
                value={first_name}
                onChange={handleFirst_name}
                onFocus={handleFocus}
                maxLength={15}
              />
            </div>
            <div className="w-full">
              {errors.last_name && <span className="text-red-500 text-xs absolute -mt-5 ml-2 tracking-tighter">{errors.last_name}</span>}
              <input
                className={`p-1.5 w-full rounded-xl border ${errors.last_name ? 'border-red-500' : 'border-gray-300'} text-gray-800`}
                type="text"
                name="last_name"
                placeholder="Last Name"
                value={last_name}
                onChange={handleLast_name}
                onFocus={handleFocus}
                maxLength={15}
              />
            </div>
          </div>

          <div className="w-full relative">
            {errors.contact_no && <span className="text-red-500 text-xs absolute -mt-4">{errors.contact_no}</span>}
            <input
              className={`p-1.5 w-full rounded-xl border ${errors.contact_no ? 'border-red-500' : 'border-gray-300'} text-gray-800`}
              type="text"
              name="contact_no"
              placeholder="Contact Number"
              value={contact_no}
              onChange={handleContactNo}
              onFocus={handleFocus}
              maxLength={11}
            
            />
          </div>
          <div className="w-full relative">
            {errors.email && <span className="text-red-500 text-xs absolute -mt-4">{errors.email}</span>}
            <input
              className={`p-1.5 w-full rounded-xl border ${errors.email ? 'border-red-500' : 'border-gray-300'} text-gray-800`}
              type="email"
              name="email"
              placeholder="Email (abc@gmail.com)"
              value={email}
              onChange={handleEmailChange}
              onFocus={handleFocus}
              maxLength={50}
            />
          </div>
          <div className="w-full relative">
            {errors.username && <span className="text-red-500 text-xs absolute -mt-4 tracking-tighter">{errors.username}</span>}
            <input
              className={`p-1.5 w-full rounded-xl border ${errors.username ? 'border-red-500' : 'border-gray-300'} text-gray-800`}
              type="text"
              name="username"
              placeholder="Username"
              value={username}
              onChange={handleUserName}
              onFocus={handleFocus}
              maxLength={25}
              minLength={5}
            />
          </div>
          <div className="relative w-full">
            {errors.password && <span className="text-red-500 text-xs absolute -mt-4">{errors.password}</span>}
            <input
              className={`p-1.5 w-full rounded-xl border ${errors.password ? 'border-red-500' : 'border-gray-300'} text-gray-800`}
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={password}
              onChange={handlePasswordChange}
              max={15}
              min={8}
              onFocus={handleFocus}
            />
            <span
              className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
              onClick={togglePasswordVisibility}
            >
               {showPassword ? <FaEyeSlash size={16} className="mt-1" /> : <FaEye size={16}  className="mt-1" />}
            </span>
          </div>
          <div className="relative w-full">
            {errors.confirmPassword && <span className="text-red-500 text-xs absolute -mt-4">{errors.confirmPassword}</span>}
            <input
              className={`p-1.5 w-full rounded-xl border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'} text-gray-800`}
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm Password"
              value={confirmPassword}
              max={15}
              min={8}
              onChange={handleConfirmPasswordChange}
              onFocus={handleFocus}
            />

            <span
              className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
              onClick={toggleConfirmPasswordVisibility}
            >
               {showConfirmPassword ? <FaEyeSlash size={16} className="mt-1" /> : <FaEye size={16}  className="mt-1" />}
            </span>
          </div>
          <div className="grid place-items-center">
          <button
  className={`bg-[#002D74] text-white rounded-xl py-2 ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-700"} transition duration-500 ease-in-out text-center`}
  type="submit"
  disabled={loading} 

              style={{ width: 90 }} >
                {loading ? "Loading..." : "Signup"}
            </button>
          </div>
        </form>
        {submitted && <Link href="../../dashboard" />}
        <div className="mt-3 text-xs flex justify-center items-center">
          <p className="text-sm text-[#002D74] ">Already have an account?</p>
          <Link href="../Login" className="text-sm text-[#002D74]  transition duration-500 ease-in-out ml-2">
            Login
          </Link>
        </div>
      </div>
      <Toaster position="top-center"  />
    </div>

  );
};

export default Signup;

