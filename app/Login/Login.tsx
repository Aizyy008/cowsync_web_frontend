"use client";
import React, { useState, useEffect, ChangeEvent } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import Image from "next/image";
import loginpic2 from "../../assets/loginpic2.jpg";
import Logo from "../../assets/cowsyncLogo.png";
import { FormInputs } from "../../types/types.js";
import Link from "next/link";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Toaster, toast } from 'react-hot-toast'
import "react-toastify/dist/ReactToastify.css";

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [username, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInputs>();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = Cookies.get("jwt");
    if (token) {
      setIsAuthenticated(true);
      if (
        typeof window !== "undefined" &&
        localStorage.getItem("user_role") == "Farmer"
      ) {
        router.push("../FarmOwnerDashboard");
      } else if (
        typeof window !== "undefined" &&
        localStorage.getItem("user_role") == "Admin"
      ) {
        router.push("../AdminDashboard");
      }
    }
    setIsClient(true);
  }, [router]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const token = Cookies.get("jwt");
      if (token) {
        toast.dismiss();
        toast.error("You can't go back to the login page until you log out.");
        event.preventDefault();
        if (
          typeof window !== "undefined" &&
          localStorage.getItem("user_role") == "Farmer"
        ) {
          window.location.replace("../FarmOwnerDashboard");
        } else if (
          typeof window !== "undefined" &&
          localStorage.getItem("user_role") == "Admin"
        ) {
          window.location.replace("../AdminDashboard");
        }
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [router]);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleUserName = (event: ChangeEvent<HTMLInputElement>) => {
    setUserName(event.target.value);
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
  };


  
  const submitLogin: SubmitHandler<FormInputs> = async (data) => {
    setLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/login/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: data.username,
            password: data.password,
          }),
        }
      );
      setLoading(false);
  
      if (response.ok) {
        const data = await response.json();
        console.log("Login successful:", data);
  
        // Show success message
        toast.dismiss();
        toast.success("Login successful!");
  
        const token = data.jwt;
        Cookies.set("jwt", token, { expires: 7 });
  
        if (typeof window !== "undefined") {
          localStorage.setItem("jwt", token);
  
          if (data.user_role == "Admin") {
            try {
              const adminResponse = await fetch(
                `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-user-id/${username}/`,
                {
                  method: "GET",
                  headers: { "Content-Type": "application/json" },
                }
              );
  
              if (adminResponse.ok) {
                const adminData = await adminResponse.json();
                localStorage.setItem("admin_id", adminData.user_id);
                setIsAuthenticated(true);
                window.location.replace("../AdminDashboard");
              } else {
                toast.dismiss();
                toast.error("Error: Please check your internet connection.");
              }
            } catch (error) {
              toast.dismiss();
              toast.error((error as Error).message);
            }
          } else if (data.user_role == "Farmer") {
            try {
              const farmerResponse = await fetch(
                `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farmerID/`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    username: username,
                  }),
                }
              );
  
              if (farmerResponse.ok) {
                const farmerData = await farmerResponse.json();
                localStorage.setItem("farmer_id", farmerData.id);
                setIsAuthenticated(true);
                window.location.replace("../FarmOwnerDashboard");
              } else {
                toast.dismiss();
                toast.error("Error getting role");
              }
            } catch (error) {
              toast.dismiss();
              toast.error((error as Error).message);
            }
          }
  
          // Storing user information in localStorage
          localStorage.setItem("user_fullname", data.user_fullname);
          localStorage.setItem("user_role", data.user_role);
          localStorage.setItem("user_username", data.user_username);
          localStorage.setItem("user_email", data.user_email);
          localStorage.setItem("user_contactNo", data.user_contact_no);
          localStorage.setItem("user_firstName", data.user_first_name);
          localStorage.setItem("user_lastName", data.user_last_name);
          localStorage.setItem("user_image", data.user_image);
          localStorage.setItem("user_image_url", data.user_image_url);
          localStorage.setItem("login_user_id", data.user_id);
          localStorage.setItem("isAuthenticated", "true");
  
          setIsAuthenticated(true);
        }
      } else {
        toast.dismiss();
        toast.error("Login error: Please check your username and password.");
      }
    } catch (error) {
      toast.dismiss();
      toast.error((error as Error).message);
    }
  
    if (typeof window != undefined && localStorage.getItem("isAuthenticated") === "true") {
      return null;
    }
  
    if (!isClient) {
      return null;
    }
  };
  

  return (
    <>
  <Toaster position="top-center"    />

      <div className="flex items-center justify-center h-screen relative">
        <div className="absolute top-0 left-0 w-full h-full">
        
          <Image
            src={loginpic2}
            alt="login banner"
            layout="fill"
            objectFit="cover"
          />
        
        </div>

        <div className="z-10 bg-gray-200 bg-opacity-50 rounded-xl p-8 transition duration-500 ease-in-out hover:bg-gray-100">
          <div className="text-center mb-8">
          <Link href='../'>
            <Image
              src={Logo}
              alt="logo"
              width={50}
              height={50}
              className="mx-auto"
            />
            </Link>
            <h2 className="font-bold text-2xl text-[#002D74] mt-4">Login</h2>
            <p className="text-sm mt-4 text-[#002D74]">
              If you are already a member, easily log in
            </p>
          </div>
          
          <form
            onSubmit={handleSubmit(submitLogin)}
            className="flex flex-col gap-4"
            encType="multipart/form-data"
          >
            <div>
              <input
                {...register("username", { required: "Username is required" })}
                className="p-2 rounded-xl border text-gray-800 w-full"
                type="text"
                name="username"
                value={username}
                onChange={handleUserName}
                placeholder="Username"
                maxLength={25}
                minLength={5}
              />
              {errors.username && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div className="relative">
              <input
                {...register("password", { required: "Password is required" })}
                className="p-2 rounded-xl border w-full text-gray-800"
                type={showPassword ? "text" : "password"}
                name="password"
                value={password}
                onChange={handlePasswordChange}
                placeholder="Password"
                maxLength={25}
                minLength={8}
              />
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.password.message}
                </p>
              )}
              {showPassword ? (
                <FaEyeSlash
                  size={16}
                  className="absolute top-1 right-3 translate-y-1/2 cursor-pointer text-gray-800"
                  onClick={togglePasswordVisibility}
                />
              ) : (
                <FaEye
                  size={16}
                  className="absolute top-1 right-3 translate-y-1/2 cursor-pointer text-gray-800"
                  onClick={togglePasswordVisibility}
                />
              )}
            </div>

            <button
  className={`bg-[#002D74] text-white rounded-xl py-2 ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-700"} transition duration-500 ease-in-out text-center`}
  type="submit"
  disabled={loading} 
>
  {loading ? "Loading..." : "Login"}
</button>

          </form>

          <div className="mt-5 text-xs flex justify-center items-center">
            <Link
              href="../forgotPassword"
              className="text-gray-800 hover:bg-gray-200 hover:text-gray-900 transition duration-500 ease-in-out ml-2"
            >
              Forgot your password?
            </Link>
          </div>

          <div className="mt-3 text-xs flex justify-center items-center">
            <p className="text-gray-800">Dont have an account?</p>
            <Link
              href="../Signup"
              className="text-gray-800 hover:bg-gray-200 hover:text-gray-900 transition duration-500 ease-in-out ml-2"
            >
              Register
            </Link>
          </div>
          <div className="mt-3 text-xs flex justify-center items-center">
            <p className="text-gray-800">Need Help?</p>
            <Link
              href="../ContactUs"
              className="text-gray-800 hover:bg-gray-200 hover:text-gray-900 transition duration-500 ease-in-out ml-2"
            >
              Contact Us
            </Link>
          </div>
        </div>
       
      </div>
    </>
  );
};

export default Login;