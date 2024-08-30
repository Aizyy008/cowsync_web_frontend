"use client";
import React, { useState, ChangeEvent, MouseEvent, useEffect } from "react";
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
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [timer, setTimer] = useState(30);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);


  useEffect(() => {
    // Timer countdown logic
    if (timer > 0) {
      const countdown = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(countdown);
    } else {
      setIsButtonDisabled(false);
    }
  }, [timer]);
  
  const notify = () => {
    toast.success("Continue to login", {
      position: "top-center",
      autoClose: 3000,
    });
  };

  const handleEmailSubmit = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    
    const newErrors: any = {};
    let isValid = true;
  
    // Check if username is not empty
    if (!username) {
      newErrors.username = "Username is required";
      isValid = false;
    }
    // Check if username length is between 5 to 25 characters
    else if (username.length < 5 || username.length > 25) {
      newErrors.username = "Username must be between 5 to 25 characters.";
      isValid = false;
    }
    // Check if username follows the standard pattern
    else if (!/^[A-Za-z][A-Za-z0-9._-]*$/.test(username)) {
      newErrors.username = "Username must start with an alphabet and can contain letters, numbers, dots, underscores, or hyphens.";
      isValid = false;
    }
  
    // If all validations pass, call the method
    if (isValid) {
      try {
        await getUserMailByUsername(username);
      } catch (error) {
        console.error("Error sending OTP:", error);
      }
    } else {
      setErrors(newErrors);
    }
  };
  

  const handleVerificationSubmit = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const newErrors: { otp?: string } = {};

    // Validate OTP
    if (!verificationCode) {
      newErrors.otp = "OTP is required";
    } else if (!/^\d{5}$/.test(verificationCode)) {
      newErrors.otp = "OTP must be exactly 5 digits";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await verifyOTP(email, Number(verificationCode));
    } catch (error) {
      console.error("Error verifying OTP:", error);
    }
  };

  const resendOTP = () => {
    sendOTP(email);  // Assuming sendOTP is a function that sends the OTP
    setTimer(30);    // Reset the timer
    setIsButtonDisabled(true);  // Disable the button again
  };
  const handlePasswordSubmit = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const newErrors: { password?: string; confirmPassword?: string } = {};
    let isValid = true;

    // Step 1: Check if both fields are not empty
    if (!newPassword) {
      newErrors.password = "Password is required.";
      isValid = false;
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
      isValid = false;
    }

    // Early return if either field is empty
    if (!isValid) {
      setErrors(newErrors);
      return;
    }

    // Step 2: Validate password format if fields are not empty
    if (!/^(?=.*[A-Za-z]{4,})(?=.*\d{3,})(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/.test(newPassword)) {
      newErrors.password = "Password must have at least 8 characters: 4 letters, 3 digits, and 1 special character.";
      isValid = false;
    }

    // Step 3: Validate if passwords match
    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
      isValid = false;
    }

    // Step 4: Set errors and return if any validations fail
    if (!isValid) {
      setErrors(newErrors); // Assuming you have a setErrors method to handle errors.
      return;
    }

    // Step 5: If all validations pass, proceed to reset the password
    try {
      await resetPassword(username, newPassword);
      toast.success("Password reset successfully!", {
        position: "top-center",
        autoClose: 3000,
      });
    } catch (error) {
      console.error("Error resetting password:", error);
      toast.error("Failed to reset password. Please try again.", {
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
        localStorage.setItem("Generated OTP", data.otp);
        toast.success(`OTP is sent to your registered email.`, {
          position: "top-center",
          autoClose: 3000,
        });
        setTimeout(() => {
          setStep(2);
      }, 2000); 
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

        setTimeout(() => {
          setStep(3);
      }, 2000); 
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
             className={`p-2 rounded-xl border text-gray-800 w-full ${errors.email ? 'border-red-500' : ''}`}
             value={username}
             onChange={(e) => setUsername(e.target.value)}
             maxLength={25}
             minLength={5}
           />
           {errors.username && (
             <span className="text-red-500 text-xs mt-1 block">
               {errors.username}
             </span>
           )}
           <button
             onClick={handleEmailSubmit}
             className="w-full p-3 bg-[#002D74] mt-5 text-white rounded-xl py-2 hover:bg-blue-700 transition duration-500 ease-in-out text-center"
           >
             Continue
           </button>
           <div className="mt-3 text-xs flex justify-center items-center">
             <p className="text-sm text-[#002D74]">Already have an account?</p>
             <Link href="../Login" className="text-sm text-[#002D74] transition duration-500 ease-in-out ml-2">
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
             maxLength={5}
             onChange={(e) => {
              setVerificationCode(e.target.value)
              setErrors({...errors, otp: '' });
             }}
             onKeyPress={(e) => {
              // Prevent non-numeric input
              if (!/[0-9]/.test(e.key)) {
                e.preventDefault();
                setErrors({ ...errors, otp: 'Please enter only numeric values.' });
              }
            }}
           />
           {errors.otp && <span className="text-red-500 text-xs mt-1 block">{errors.otp}</span>}
     
           <button
             onClick={handleVerificationSubmit}
             className="w-full p-3 bg-[#002D74] mt-5 text-white rounded-xl py-2 hover:bg-blue-700 transition duration-500 ease-in-out text-center"
           >
             Verify
           </button>
     
           <button
             onClick={resendOTP}
             disabled={isButtonDisabled}
             className={`w-full p-3 mt-3 text-white rounded-xl py-2 text-center transition duration-500 ease-in-out ${isButtonDisabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#002D74] hover:bg-blue-700'}`}
           >
             {isButtonDisabled ? `Resend OTP in ${timer}s` : 'Resend OTP'}
           </button>
     
           <div className="mt-3 text-xs flex justify-center items-center">
             <p className="text-sm text-[#002D74] ">Already have an account?</p>
             <Link href="../Login" className="text-sm text-[#002D74] transition duration-500 ease-in-out ml-2">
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
        max={15}
        min={8}
        onChange={(e) => setNewPassword(e.target.value)}
      />
      {errors.password && <span className="text-red-500 text-xs mt-1 block">{errors.password}</span>}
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
        max={15}
        min={8}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />
      {errors.confirmPassword && <span className="text-red-500 text-xs mt-1 block">{errors.confirmPassword}</span>}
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
