"use client";
import React, { useState, ChangeEvent, FormEvent } from "react";
import contactUs from "../../assets/contactuss.jpg";
import Image from "next/image";
import Logo from "../../assets/cowsyncLogo.png";

const ContactUs: React.FC = () => {
  const [email, setEmail] = useState<string>("");

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setEmail(event.target.value);
  };

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault();
    // Handle form submission
  };

  return (
    <>
     <div className="flex items-center justify-center h-screen relative">
    {/* Background Image */}
    
    <div className="absolute top-0 left-0 w-full h-full">
          <Image
            src={contactUs}
            alt="login banner"
            layout="fill"
            objectFit="cover"
          />
        </div>

      {/* Form */}
      <div className="z-10 bg-gray-200 bg-opacity-50 rounded-xl p-8 transition duration-500 ease-in-out hover:bg-gray-100">
      <div className="text-center mb-8">
            <h2 className="font-bold text-2xl text-[#002D74] mb-4">Contact Us</h2>
            <p className="text-sm font-bold text-[#002D74] mb-4">
              Fill out the form and we will offer the best solution for you.
            </p>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <input
                className="p-2 rounded-xl border w-full text-gray-800"
                type="text"
                name="contactnumber"
                placeholder="Contact Number"
              />

              <input
                className="p-2 rounded-xl border w-full text-gray-800"
                type="email"
                name="email"
                placeholder="Email (optional)"
                value={email}
                onChange={handleEmailChange}
              />

              <textarea
                className="p-2 rounded-xl border w-full text-gray-800"
                name="Message"
                placeholder="Message"
                rows={4}
                cols={50}
              />
              <button
                className="bg-[#002D74] text-white rounded-xl py-2 hover:bg-blue-700 transition duration-500 ease-in-out"
                type="submit"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactUs;
