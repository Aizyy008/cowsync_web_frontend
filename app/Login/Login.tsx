"use client";
import React, { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import Image from "next/image";
import loginpic2 from "../../assets/loginpic2.jpg";
import Logo from "../../assets/cowsyncLogo.png";
import { FormInputs } from "../../types/types.js";
import Link from "next/link";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import useCallback from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [username, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInputs>();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const token = Cookies.get("jwt");
    if (token) {
      setIsAuthenticated(true);
      if (localStorage.getItem("user_role") == "Farmer") {
        router.push("../app/EditProfile");
      } else if (localStorage.getItem("user_role") == "Admin") {
        router.push("../app/AdminSetting"); // Redirect to dashboard if user is authenticated
      }
    }
    setIsClient(true);
  }, [router]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const token = Cookies.get("jwt");
      if (token) {
        setErrorMessage(
          "You can't go back to the login page until you log out."
        );
        event.preventDefault();
        if (localStorage.getItem("user_role") == "Farmer") {
          router.push("../app/EditProfile");
        } else if (localStorage.getItem("user_role") == "Admin") {
          router.push("../app/AdminSetting"); // Redirect to dashboard if user is authenticated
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

  const checkFarmerID = async (username: string) => {};

  const checkAdminID = async (username: string) => {};

  const submitLogin: SubmitHandler<FormInputs> = async (data) => {
    try {
      const response = await fetch("http://127.0.0.1:8000/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: data.username,
          password: data.password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Login successful:", data);

        //JWT stored in cookies
        const token = data.jwt;
        Cookies.set("jwt", data.jwt, { expires: 7 });
        localStorage.setItem("jwt", token);

        if (data.user_role == "Admin") {
          alert('Role is: '+data.user_role); 
          try {
            alert('sending response');
            const response = await fetch(
              `http://127.0.0.1:8000/get-user-id/${username}/`,
              {
                method: "GET",
                headers: { "Content-Type": "application/json" }
              }
            );
            alert("response is received");
            if (response.ok) {
              alert("Admin ID is retrieved");
              const data = await response.json();
              alert("Admin ID retreive successfully:" + data.user_id);

              localStorage.setItem("admin_id", data.user_id);

              setIsAuthenticated(true);
              router.push("../../FarmOwnerDashboard");
        //       window.history.pushState(null, '', '../AdminSetting');
        // window.addEventListener('popstate', () => {
        //   router.replace('../AdminSetting');
        // });
            } else {
              setErrorMessage("Error: Please check your internet connection.");
            }
          } catch (error) {
            setErrorMessage((error as Error).message);
          }
        } else if (data.user_role == "Farmer") {
          try {
            const response = await fetch(
              "http://127.0.0.1:8000/check-farmerID/",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  username: username,
                }),
              }
            );

            if (response.ok) {
              const data = await response.json();
              alert("Farmer ID retreive successfully:" + data.id);

              localStorage.setItem("farmer_id", data.id);

              setIsAuthenticated(true);
              router.push("../EditProfile");
              // window.history.pushState(null, '', '../EditProfile');
              // window.addEventListener('popstate', () => {
              //   router.replace('../EditProfile');
              // });
              
            } else {
              alert("error getting role");
              setErrorMessage("Error getting role");
            }
          } catch (error) {
            setErrorMessage((error as Error).message);
          }
        }

        localStorage.setItem("user_fullname", data.user_fullname);
        localStorage.setItem("user_role", data.user_role);
        localStorage.setItem("user_username", data.user_username);
        localStorage.setItem("user_email", data.user_email);
        localStorage.setItem("user_contactNo", data.user_contact_no);
        localStorage.setItem("user_firstName", data.user_first_name);
        localStorage.setItem("user_lastName", data.user_last_name);
        localStorage.setItem("user_image", data.user_image);
        localStorage.setItem("login_user_id", data.user_id);
        setIsAuthenticated(true);
        localStorage.setItem("isAuthenticated", "true");
      } else {
        setErrorMessage(
          "Login error: Please check your username and password."
        );
      }
    } catch (error) {
      setErrorMessage((error as Error).message);
    }

    if (localStorage.getItem("isAuthenticated") === "true") {
      return null; // Prevent rendering login form if user is authenticated
    }

    if (!isClient) {
      return null; // Prevent rendering until the component is mounted on the client
    }
  };

  return (
    <>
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
            <h2 className="font-bold text-2xl text-[#002D74] mt-4">Login</h2>
            <p className="text-sm text-[#002D74]">
              If you are already a member, easily log in
            </p>
          </div>
          {errorMessage && (
            <p className="text-red-500 text-center mb-4">{errorMessage}</p>
          )}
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
              className="bg-[#002D74] text-white rounded-xl py-2 hover:bg-blue-700 transition duration-500 ease-in-out text-center"
              type="submit"
            >
              Login
            </button>
          </form>

          <div className="mt-5 text-xs flex justify-center items-center">
            <Link
              href="../forgotPassword"
              className="text-gray-800 hover:bg-gray-200 hover:text-gray-900 transition duration-500 ease-in-out ml-2"
            >
              Forgot your password ?
            </Link>
          </div>

          <div className="mt-3 text-xs flex justify-center items-center">
            <p className="text-gray-800">Don't have an account ?</p>
            <Link
              href="../Signup"
              className="text-gray-800 hover:bg-gray-200 hover:text-gray-900 transition duration-500 ease-in-out ml-2"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
