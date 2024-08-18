"use client";
import React, { useState, ChangeEvent, MouseEvent } from "react";
import Image from "next/image";
import forgotPassword from "../../assets/forgot3.jpg";
import Link from "next/link";
import Logo from '../../assets/cowsyncLogo.png';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import loginpic2 from '../../assets/loginpic2.jpg';
import { FaEye, FaEyeSlash } from "react-icons/fa";

const ForgotPassword: React.FC = () => {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const notify = () => {
    toast.success("Continue to login", {
      position: "top-center",
      autoClose: 3000,
    });
  };

  const handleEmailSubmit = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      await getUserMailByUsername(username);
      
    } catch (error) {
      console.error("Error sending OTP:", error);
    }
  };

  const handleVerificationSubmit = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      await verifyOTP(email, Number(verificationCode));
    } catch (error) {
      console.error("Error verifying OTP:", error);
    }
  };

  const handlePasswordSubmit = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (newPassword === confirmPassword) {
      try {
        await resetPassword(username, newPassword);
      } catch (error) {
        console.error("Error resetting password:", error);
      }
    } else {
      toast.error("Passwords don't match each other", {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  const getUserMailByUsername = async (username: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-user-email-by-username/${username}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        toast.error(`Username is not registered. Please provide valid username`,{
          position: "top-center",
          autoClose: 3000,
        });
      } else {
        const data = await response.json();
        setEmail(data.email);
        await sendOTP(data.email);
        
      }
    } catch (error) {
      console.error("Error fetching user by username:", error);
      toast.error("Error fetching user by username. Please try again.", {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  const sendOTP = async (email: string) => {
   if(typeof window !== "undefined"){
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/send_otp/${email}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        toast.error(`Failed to send OTP. Please try again`, {
          position: "top-center",
          autoClose: 3000,
        });
      } else {
        const data = await response.json();
        localStorage.setItem("Generated OTP", data.OTP);
        toast.success("OTP is sent to your email", {
          position: "top-center",
          autoClose: 3000,
        });
        setStep(2);
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      toast.error(`Error sending OTP. Please check your internet connection`, {
        position: "top-center",
        autoClose: 3000,
      });
    }
   }
  };

  const verifyOTP = async (email: string, otp: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/verify_otp/email/${email}/otp/${otp}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        toast.error("OTP is not valid. Please enter valid OTP", {
          position: "top-center",
          autoClose: 3000,
        });
      } else {
        toast.success("OTP verified successfully", {
          position: "top-center",
          autoClose: 3000,
        });
        setStep(3);
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      toast.error(`OTP verification failed. Check your internet connection: ${error}`, {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  const resetPassword = async (username: string, newPassword: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-user-password/${username}/password/${newPassword}/`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        }
      });

      if (!response.ok) {
        toast.error("Error reseting password. Please try again", {
          position: "top-center",
          autoClose: 3000,
        });
      }else{
        toast.success("Password updated successfully", {
          position: "top-center",
          autoClose: 3000,
        });
        setStep(4);
      }
    } catch (error) {
      console.error("Error resetting password:", error);
      toast.error("Error resetting password. Please check your internet connection", {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  return (
    <div className="flex items-center justify-center h-screen relative">
      {/* Background Image */}
      <div className="absolute top-0 left-0 w-full h-full">
        <Image
          src={loginpic2}
          alt="login banner"
          layout="fill"
          objectFit="cover"
        />
      </div>

      {/* Form */}
      <div className="z-10 bg-gray-200 bg-opacity-50 rounded-xl p-8 transition duration-500 ease-in-out hover:bg-gray-100">
        <div className="text-center mb-8">
          <Image
            src={Logo}
            alt="logo"
            width={50}
            height={50}
            className="mx-auto"
          />
        </div>
        <form className="flex flex-col gap-4 w-80 h-50" encType="multipart/form-data">
          {step === 1 && (
            <div className="w-full max-w-md">
              <h2 className="font-bold text-2xl text-[#002D74] mb-3 text-center">Forgot Password</h2>
              <p className="text-md text-center text-[#002D74] mb-10">Enter your Username to reset Password</p>
              <input
                type="text"
                placeholder="Enter your username (e.g. rehman123)"
                className="p-2 rounded-xl border text-gray-800 w-full"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <button
                onClick={handleEmailSubmit}
                className="w-full p-3 bg-[#002D74] mt-5 text-white rounded-xl py-2 hover:bg-blue-700 transition duration-500 ease-in-out text-center"
              >
                Continue
              </button>
              <div className="mt-3 text-xs flex justify-center items-center">
          <p className="text-sm text-[#002D74] ">Already have an account?</p>
          <Link href="../Login" className="text-sm text-[#002D74]  transition duration-500 ease-in-out ml-2">
            Login
          </Link>
        </div>
            </div>
            
          )}

          {step === 2 && (
            <div className="w-full max-w-md p-8 pb-0 pt-0">
              <h3 className="font-bold text-2xl text-[#002D74] mb-6 text-center">Verify OTP</h3>
              <p className="text-md text-center text-[#002D74] mb-10">Please check your email for OTP</p>
              <input
                type="text"
                placeholder="Enter verification code"
                className="p-2 rounded-xl border text-gray-800 w-full"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
              />
              <button
                onClick={handleVerificationSubmit}
                className="w-full p-3 bg-[#002D74] mt-5 text-white rounded-xl py-2 hover:bg-blue-700 transition duration-500 ease-in-out text-center"
              >
                Verify
              </button>
              <div className="mt-3 text-xs flex justify-center items-center">
          <p className="text-sm text-[#002D74] ">Already have an account?</p>
          <Link href="../Login" className="text-sm text-[#002D74]  transition duration-500 ease-in-out ml-2">
            Login
          </Link>
        </div>
            </div>
          )}

{step === 3 && (
  <div className="w-full max-w-md p-8 pb-0 pt-0 relative">
    <h3 className="font-bold text-2xl text-[#002D74] mb-6 text-center">Reset Password</h3>
    <div className="relative">
      <input
        type={showNewPassword ? "text" : "password"}
        placeholder="New password"
        className="p-2 rounded-xl border text-gray-800 w-full pr-12"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />
      <div
        onClick={() => setShowNewPassword(!showNewPassword)}
        className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-700 cursor-pointer"
      >
        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
      </div>
    </div>
    <div className="relative mt-4">
      <input
        type={showConfirmPassword ? "text" : "password"}
        placeholder="Confirm new password"
        className="p-2 rounded-xl border text-gray-800 w-full pr-12"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />
      <div
        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
        className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-700 cursor-pointer"
      >
        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
      </div>
    </div>
    <button
      onClick={handlePasswordSubmit}
      className="w-full p-3 bg-[#002D74] mt-5 text-white rounded-xl py-2 hover:bg-blue-700 transition duration-500 ease-in-out text-center"
    >
      Reset Password
    </button>
    <div className="mt-3 text-xs flex justify-center items-center">
      <p className="text-sm text-[#002D74]">Already have an account?</p>
      <Link href="../Login" className="text-sm text-[#002D74] transition duration-500 ease-in-out ml-2">
        Login
      </Link>
    </div>
  </div>
)}


          {step === 4 && (
            <div className="w-full max-w-md p-8 pb-0 pt-0">
              <h3 className="font-bold text-2xl text-[#002D74] mb-6 text-center">Password Reset Successful</h3>
              <p className="text-md text-center text-[#002D74] mb-10">Your password has been reset successfully.</p>
              <Link href="/Login">
                <button
                  onClick={notify}
                  className="w-full p-3 bg-[#002D74] mt-5 text-white rounded-xl py-2 hover:bg-blue-700 transition duration-500 ease-in-out text-center"
                >
                  Continue to Login
                </button>
              </Link>
            </div>
          )}
        </form>
        <ToastContainer position="top-center" autoClose={5000} />
      </div>
    </div>
  );
};

export default ForgotPassword;
