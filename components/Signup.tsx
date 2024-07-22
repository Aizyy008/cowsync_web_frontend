"use client";

import React, { useState, useEffect, ChangeEvent, FocusEvent, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import signUpPic from "../assets/signuppic2.jpg";
import Logo from "../assets/cowsyncLogo.png";
import { useRouter } from 'next/navigation';


const Eye = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye" viewBox="0 0 16 16">
    <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z" />
    <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0" />
  </svg>
);

const EyeSlash = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye-slash" viewBox="0 0 16 16">
    <path d="M1.646 1.646a.5.5 0 0 1 .708 0l12 12a.5.5 0 0 1-.708.708l-12-12a.5.5 0 0 1 0-.708zM8 5.5a3.5 3.5 0 0 0-2.493 6.002l1.746-1.746A1.5 1.5 0 0 1 8 8.5a1.5 1.5 0 0 1 1.5 1.5 1.5 1.5 0 0 1-2.603.974l1.744-1.744A3.482 3.482 0 0 0 8 5.5zM2.343 3.757L3.757 2.343a.5.5 0 0 1 .665-.048l10.582 10.582a.5.5 0 0 1-.713.7l-1.503-1.503a4.482 4.482 0 0 1-.646.708l1.5 1.5a5.482 5.482 0 0 0 .773-.924l1.007 1.007a8.013 8.013 0 0 1-1.96 1.173l1.05 1.05a7.013 7.013 0 0 0 2.267-2.312l1.46 1.46a8.013 8.013 0 0 1-2.253 2.197l1.05 1.05a7.013 7.013 0 0 0 2.151-2.243l1.5 1.5a8.013 8.013 0 0 1-2.144 2.133l1.047 1.047a7.013 7.013 0 0 0 2.08-2.183l1.52 1.52a.5.5 0 0 1-.07.757l-12-12a.5.5 0 0 1-.048-.665z" />
    <path fillRule="evenodd" d="M13.646 13.646a.5.5 0 0 1-.708 0l-12-12a.5.5 0 1 1 .708-.708l12 12a.5.5 0 0 1 0 .708z" />
  </svg>
);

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
  const [errors, setErrors] = useState<{ [key: string]: string }>({});


  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleFirst_name = (event: ChangeEvent<HTMLInputElement>) => {
    setFirst_name(event.target.value);
  };

  const handleLast_name = (event: ChangeEvent<HTMLInputElement>) => {
    setLast_name(event.target.value);
  };

  const handleContactNo = (event: ChangeEvent<HTMLInputElement>) => {
    setContactNo(event.target.value);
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
      alert("Form submitted successfully!");
      try {
        const response = await fetch('http://127.0.0.1:8000/add-farmer/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (response.ok) {
          // Handle successful signup response
          console.log(formData)
          console.log('Farmer Signup successful:', await response.json());
          // Redirect to the login page after successful signup
          router.push("../Login");
        } else {
          // Handle signup error
          console.error('Signup error:', response.statusText);
        }
      } catch (error) {
        // Handle fetch error
        console.error('Error submitting signup form:', error);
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
      alert("Form submitted successfully!");
      
      try {

        const response = await fetch('http://127.0.0.1:8000/signup/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (response.ok) {
          // Handle successful signup response
          console.log(formData)
          const data = await response.json();
          console.log('User Signup successful:',data);
          localStorage.setItem('registered_user_id',data.id);
          localStorage.setItem('registered_user_username',data.username);
          localStorage.setItem('registered_user_first_name',data.first_name);
          localStorage.setItem('registered_user_last_name',data.last_name);
          localStorage.setItem('registered_user_role',data.role);
          localStorage.setItem('registered_user_email',data.email);
          localStorage.setItem('registered_user_contactNo',data.contact_no);
          localStorage.setItem('registered_user_password',data.password);
          localStorage.setItem('registered_user_confirm_password',data.confirm_password);
          submitFarmer(e);
        } else {
          // Handle signup error
          console.error('Signup error:', response.statusText);
        }
      } catch (error) {
        // Handle fetch error
        console.error('Error submitting signup form:', error);
      }
      
      setSubmitted(true); // Update submitted state
    } else {
      // Handle form validation errors
    }
  };


  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    if (!first_name) {
      newErrors.first_name = "First Name is required.";
      isValid = false;
    }
    if (!last_name) {
      newErrors.last_name = "Last Name is required.";
      isValid = false;
    }
    if (!contact_no) {
      newErrors.contact_no = "Contact Number is required.";
      isValid = false;
    }
    else if (!/^\d{10,11}$/.test(contact_no)) {
      newErrors.contact_no = "Contact number should be 10 or 11 digits.";
      isValid = false;
    }
    if (!email) {
      newErrors.email = "Email is required.";
      isValid = false;
    } else if (!/^[^\s@]+@gmail\.com$/.test(email)) {
      newErrors.email = "Email should be a valid @gmail.com address.";
      isValid = false;
    }
    if (!username) {
      newErrors.username = "Username is required.";
      isValid = false;
    }
    if (!password) {
      newErrors.password = "Password is required.";
      isValid = false;
    }
    if (!confirmPassword) {
      newErrors.confirmPassword = "Confirm Password is required.";
      isValid = false;
    } else if (password !== confirmPassword) {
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
          <Image src={Logo} alt="logo" width={50} height={50} className="mx-auto" />
          <h2 className="font-bold text-2xl text-[#002D74] mt-2">Sign up</h2>
          <p className="text-sm text-[#002D74] mt-0.5 ">If you are already a member, easily log in</p>
        </div>

        <form onSubmit={submitSignUp} className="flex flex-col gap-4" encType="multipart/form-data">
          <div className="flex flex-row gap-3">
            <div className="w-full">
              {errors.first_name && <span className="text-red-500 text-xs absolute -mt-5">{errors.first_name}</span>}
              <input
                className={`p-1.5 w-full rounded-xl border ${errors.first_name ? 'border-red-500' : 'border-gray-300'} text-gray-800`}
                type="text"
                name="first_name"
                placeholder="First Name"
                value={first_name}
                onChange={handleFirst_name}
                onFocus={handleFocus}
              />
            </div>
            <div className="w-full">
              {errors.last_name && <span className="text-red-500 text-xs absolute -mt-5">{errors.last_name}</span>}
              <input
                className={`p-1.5 w-full rounded-xl border ${errors.last_name ? 'border-red-500' : 'border-gray-300'} text-gray-800`}
                type="text"
                name="last_name"
                placeholder="Last Name"
                value={last_name}
                onChange={handleLast_name}
                onFocus={handleFocus}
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
            />
          </div>
          <div className="w-full relative">
            {errors.username && <span className="text-red-500 text-xs absolute -mt-4">{errors.username}</span>}
            <input
              className={`p-1.5 w-full rounded-xl border ${errors.username ? 'border-red-500' : 'border-gray-300'} text-gray-800`}
              type="text"
              name="username"
              placeholder="Username"
              value={username}
              onChange={handleUserName}
              onFocus={handleFocus}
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
              onFocus={handleFocus}
            />
            <span
              className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
              onClick={togglePasswordVisibility}
            >
              {showPassword ? (
                <EyeSlash className="h-6 w-6 text-gray-700" />
              ) : (
                <Eye className="h-6 w-6 text-gray-700" />
              )}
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
              onChange={handleConfirmPasswordChange}
              onFocus={handleFocus}
            />

            <span
              className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
              onClick={toggleConfirmPasswordVisibility}
            >
              {showConfirmPassword ? (
                <EyeSlash className="h-6 w-6 text-gray-700" />
              ) : (
                <Eye className="h-6 w-6 text-gray-700" />
              )}
            </span>
          </div>
          <div className="grid place-items-center">
            <button className="bg-[#002D74] text-white rounded-xl py-2 hover:bg-blue-700 transition duration-500 ease-in-out text-center"
              type="submit"
              style={{ width: 90 }} >
              Signup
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
    </div>

  );
};

export default Signup;

