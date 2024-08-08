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
      toast.error("Failed to send OTP to " + email + ". Please try again.", {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  const handleVerificationSubmit = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      await verifyOTP(email, Number(verificationCode));
    } catch (error) {
      console.error("Error verifying OTP:", error);
      toast.error("Invalid or expired OTP. Please try again.", {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  const handlePasswordSubmit = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (newPassword === confirmPassword) {
      try {
        await resetPassword(username, newPassword);
      } catch (error) {
        console.error("Error resetting password:", error);
        toast.error("Failed to reset password. Please try again.", {
          position: "top-center",
          autoClose: 3000,
        });
      }
    } else {
      toast.error("Passwords don't match", {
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
        const errorText = await response.text();
        throw new Error(`Failed to fetch user by username: ${errorText}`);
      } else {
        const data = await response.json();
        alert("Email fetched is this: "+data.email);
        setEmail(data.email);
        toast.success("User Email fetched successfully: " + data.email, {
          position: "top-center",
          autoClose: 3000,
        });
        await sendOTP(data.email);
        
      }
    } catch (error) {
      console.error("Error fetching user by username:", error);
      toast.error("No user with this username exists. Please try again.", {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  const sendOTP = async (email: string) => {
   if(typeof window !== "undefined"){
    alert("email to whom otp is sent: "+email);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/send_otp/${email}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to send OTP: ${errorText}`);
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
      toast.error(`Error sending OTP: ${error}`, {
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
        throw new Error("Invalid or expired OTP");
      } else {
        toast.success("OTP verified successfully", {
          position: "top-center",
          autoClose: 3000,
        });
        setStep(3);
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      toast.error(`Error verifying OTP: ${error}`, {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  const resetPassword = async (username: string, newPassword: string) => {
    alert("Username of whom password is updated is: "+username+" and new password is: "+newPassword);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-user-password/${username}/password/${newPassword}/`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        }
      });

      if (!response.ok) {
        throw new Error("Failed to reset password");
      }else{
        toast.success("Password updated successfully", {
          position: "top-center",
          autoClose: 3000,
        });
        setStep(4);
      }
    } catch (error) {
      console.error("Error resetting password:", error);
      throw error;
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
                placeholder="Enter your username (e.g. bob123)"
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
            </div>
          )}

          {step === 3 && (
            <div className="w-full max-w-md p-8 pb-0 pt-0">
              <h3 className="font-bold text-2xl text-[#002D74] mb-6 text-center">Reset Password</h3>
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="New password"
                className="p-2 rounded-xl border text-gray-800 w-full"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <div
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="cursor-pointer absolute top-[40%] right-4 text-gray-700"
              >
                {showNewPassword ? <FaEyeSlash /> : <FaEye />}
              </div>
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                className="p-2 rounded-xl border text-gray-800 w-full mt-4"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <div
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="cursor-pointer absolute top-[55%] right-4 text-gray-700"
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </div>
              <button
                onClick={handlePasswordSubmit}
                className="w-full p-3 bg-[#002D74] mt-5 text-white rounded-xl py-2 hover:bg-blue-700 transition duration-500 ease-in-out text-center"
              >
                Reset Password
              </button>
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
        <ToastContainer />
      </div>
    </div>
  );
};

export default ForgotPassword;
