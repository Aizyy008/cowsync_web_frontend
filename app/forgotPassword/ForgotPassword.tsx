"use client";
import React, { useState, ChangeEvent, MouseEvent } from "react";
import Image from "next/image";
import forgotPassword from "../../assets/forgotPassword.svg";
import Link from "next/link";

const ForgotPassword: React.FC = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleEmailSubmit = () => {
    setStep(2);
  };

  const handleVerificationSubmit = () => {
    setStep(3);
  };

  const handlePasswordSubmit = () => {
    if (newPassword === confirmPassword) {
      setStep(4);
    } else {
      alert("Passwords don't match");
    }
  };

  return (
    <div className="flex items-center justify-center relative bg-white  ">
      {/* Image */}
      <div className="w-8/12 relative">
        <Image
          src={forgotPassword}
          alt="forgot Password banner"
          width={695}
          height={900}
        />
      </div>

      {/* Form */}
      <div className="px-5 w-7/12 flex items-center justify-between">
        <div className="bg-gray-200 bg-opacity-50 rounded-xl p-8 transition duration-500 ease-in-out hover:bg-[#98b3df]">
          <form className="flex flex-col gap-4 w-80 h-50 ">
            {step === 1 && (
              <div className="w-full max-w-md  ">
                <h2 className="text-2xl font-bold text-red-500 mb-4">
                  COWSYNC
                </h2>
                <h3 className="text-xl mb-6">Forgot password</h3>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full p-3 mb-4 border rounded"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button
                  onClick={handleEmailSubmit}
                  className="w-full p-3 text-white bg-blue-600 rounded"
                >
                  Continue
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="w-full max-w-md p-8 ">
                <h3 className="text-xl mb-6">Verification</h3>
                <div className="flex justify-center mb-4">
                  <input
                    type="text"
                    maxLength={4}
                    className="w-16 p-3 text-center border rounded"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                  />
                </div>
                <p className="mb-4 text-center">00:30</p>
                <button
                  onClick={handleVerificationSubmit}
                  className="w-full p-3 text-white bg-blue-600 rounded"
                >
                  Verify
                </button>
                <p className="mt-4 text-center">
                  If you didn't receive a code,{" "}
                  <button className="text-blue-600">Resend</button>
                </p>
              </div>
            )}

            {step === 3 && (
              <div className="w-full max-w-md p-8  ">
                <h3 className="text-xl mb-6">New Password</h3>
                <input
                  type="password"
                  placeholder="Enter new password"
                  className="w-full p-3 mb-4 border rounded"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  className="w-full p-3 mb-4 border rounded"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  onClick={handlePasswordSubmit}
                  className="w-full p-3 text-white bg-blue-600 rounded"
                >
                  Update Password
                </button>
              </div>
            )}

            {step === 4 && (
              <div className="w-full max-w-md p-8 text-center">
                <h3 className="text-xl mb-6">Successfully</h3>
                <p>Your password has been reset successfully</p>
                <button
                  onClick={() => alert("Continue to login")}
                  className="w-full p-3 mt-4 text-white bg-blue-600 rounded"
                >
                  Continue
                </button>
              </div>
            )}
          </form>

          <div className="mt-10 grid grid-cols-3 items-center text-gray-500">
            <hr className="border-gray-400" />
            <p className="text-center text-sm">OR</p>
            <hr className="border-gray-400" />
          </div>

          <div className="mt-3 text-xs flex justify-center items-center">
            <p className="text-gray-800">Do you need help?</p>
            <Link
              href="../../contactus"
              className="text-gray-800 hover:bg-gray-200 hover:text-gray-900 transition duration-500 ease-in-out ml-2"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
