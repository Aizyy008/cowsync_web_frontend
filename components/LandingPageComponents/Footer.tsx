"use client";
import React, { useState, ChangeEvent, FormEvent,useRef } from "react";
import contactUs from "../../assets/contactuss.jpg";
import Image from "next/image";
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';
import Link from "next/link";
import Logo from "@/assets/cowsyncLogo.png"
import SocialX from "@/assets/landingPageAssests/social-x.svg";
import SocialInsta from "@/assets/landingPageAssests/social-insta.svg";
import Sociallinkdin from "@/assets/landingPageAssests/social-linkedin.svg";
import SocialPin from "@/assets/landingPageAssests/social-pin.svg";
import SocialYoutube from "@/assets/landingPageAssests/social-youtube.svg";
import { useScroll, useTransform } from 'framer-motion';

const Footer = () => {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const [email, setEmail] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const value = event.target.value;
    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(value)) {
      setErrors((prevErrors) => ({ ...prevErrors, email: "Invalid Gmail address." }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, email: "" }));
    }
    setEmail(value);
  };

  const handleFullNameChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const value = event.target.value;
    if (/^[a-zA-Z\s]{0,35}$/.test(value)) {
      setFullName(value);
      setErrors((prevErrors) => ({ ...prevErrors, fullName: "" }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, fullName: "Only alphabets and spaces are allowed, max 35 characters." }));
    }
  };

  const handleMessageChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    setMessage(event.target.value);
    if (errors.message) {
      setErrors((prevErrors) => ({ ...prevErrors, message: "" }));
    }
  };
  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    // Email validation
    if (!email) {
      newErrors.email = "Email is required.";
    } else if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email)) {
      newErrors.email = "Invalid Gmail address.";
    }

    // Full name validation
    if (!fullName) {
      newErrors.fullName = "Full name is required.";
    } else if (!/^[a-zA-Z\s]{0,35}$/.test(fullName)) {
      newErrors.fullName = "Only alphabets and spaces are allowed, max 35 characters.";
    }

    // Message validation
    if (!message) {
      newErrors.message = "Message is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (validateForm()) {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/send-query/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: fullName,
                    email: email,
                    message: message,
                }),
            });

            if (response.ok) {
                setFullName("");
                setEmail("");
                setMessage("");
                toast.dismiss();
                toast.success('Query sent successfully.', {
                });
                toast.dismiss();
                toast.success('Do check your email for a response', {
                });

                // Navigate to login screen and prevent going back
                setTimeout(() => {
                    window.location.replace('../Login');
                }, 3000); // Adjust the timeout to match your toast duration

            } else {
              toast.dismiss();
                toast.error('Failed to send query. Please try again later', {
                });
            }
        } catch (e) {
          toast.dismiss();
            toast.error('Failed to send query. Please check your internet connection', {
            });
        }
    }
};
  
  return (
    <footer id="help" ref={sectionRef}  className='bg-black text-[#BCBCBC] text-sm py-10 text-center'>
      <div className="container">
        
<div className="flex flex-row  justify-between ">

<div className=" justify-center md:w-[95%] mt-8 ">  
    <nav className="flex flex-col text-lg gap-12 md:flex-row md:justify-center">
      <a href="#">About</a>
      <a href="#">Features</a>
      <a href="#">Customers</a>
      <a href="#">Pricing</a>
      <a href="#">Help</a>
      <a href="#">Terms & Conditions</a>
    </nav>
    <div>
      <p className="mt-5 mb-5 text-lg ">Developed By CUI BATCH-21 Abdul Rehman Khan And Aizan Ahmed</p>
      
      
      <p className="mt-5 mb-5 text-lg">Supervised By Dr.Tehseen Riaz Abbasi</p>

      <p className="mt-5 mb-5 text-lg">Contact-No: +923367261108</p>
      <p className="mt-5 mb-5 text-lg">Address: Comsats University, Islamabad, Pakistan</p>
      <div className="flex justify-center gap-6 mt-6">
      <SocialX/>
      <SocialInsta/>
      <Sociallinkdin/>
      <SocialPin/>
      <SocialYoutube/>
      </div>
        <p className='mt-6'>&copy; 2024 COWSYNC. All rights reserved.</p>
    </div>
  </div>

         {/* Form */}
         <div className="w-[300px] h-[200px]  z-10 mt-10">
          <div className="text-center bg-gray-200 bg-opacity-50 rounded-xl transition duration-500 ease-in-out hover:bg-gray-100 p-4">
            <h2 className="font-bold text-md text-[#002D74] mb-4">Contact Us</h2>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit} encType="multipart/form-data">
              <input
                className=" rounded-lg border w-full text-gray-800"
                type="text"
                name="fullName"
                placeholder="Your Full Name (e.g,. John Doe)"
                value={fullName}
                onChange={handleFullNameChange}
              />
              {errors.fullName && (
                <p className="text-red-500 text-xs">{errors.fullName}</p>
              )}
              <input
                className=" rounded-lg border w-full text-gray-800"
                type="email"
                name="email"
                placeholder="Your email (e.g,. abc@gmail.com)"
                value={email}
                onChange={handleEmailChange}
              />
              {errors.email && (
                <p className="text-red-500 text-xs">{errors.email}</p>
              )}
              <textarea
                className=" rounded-lg border w-full text-gray-800"
                name="Message"
                placeholder="Your query"
                rows={4}
                cols={50}
                value={message}
                onChange={handleMessageChange}
              />
              {errors.message && (
                <p className="text-red-500 text-xs">{errors.message}</p>
              )}

              <button
                className="bg-[#002D74] mx-16 text-white rounded-xl px-2 hover:bg-blue-700 transition duration-500 ease-in-out"
                type="submit"
              >
                Send
              </button>
            </form>
          </div>
          

          
        </div>


        
      </div>
      </div>
      
    
    </footer>
  );
}

export default Footer;
