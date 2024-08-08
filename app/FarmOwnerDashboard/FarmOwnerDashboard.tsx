"use client"
import { useState, useEffect } from "react";
import { FcConferenceCall, FcPaid, FcPieChart, FcSalesPerformance } from "react-icons/fc";
import Image from "next/image";
import geofence from "../../assets/geofence.jpg";
import mypic from "../../assets/mypic.jpg";
import { MyPieChart } from "../../components/charts/MyPieChart";
import { MyBarChart } from "../../components/charts/MyBarChart";
import { MyRadarChart } from "../../components/charts/MyRadarChart";
import { MyBarChart2 } from "../../components/charts/MyBarChart2";
import Sidebar from "@/components/Sidebar";
import { MdStore } from "react-icons/md";
import { MilkLineChart } from "@/components/charts/MilkLineChart";
import { CowHealthBarChart } from "@/components/charts/CowHealthBarChart";
import { CowEntryBarChart } from "@/components/charts/CowEntryBarChart";
import noImage from "../../assets/no-image.png";

const FarmOwnerDashboard = () => {

  const [totalCows, setTotalCows] = useState<number | null>(null);
  const [totalMilk, setTotalMilk] = useState<number | null>(null);
  const [userImage, setUserImage] = useState<string>(noImage.src);
  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    
    if(typeof window !== "undefined"){
      fetchFarmIDThroughFarmerID(Number(localStorage.getItem("farmer_id")));
      fetchFarmTotalMilk();
      fetchFarmTotalCows();
      setUserImage((process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL || "") + (localStorage.getItem("user_image") || noImage.src));
      setUserName(localStorage.getItem("user_fullname") || "");
    }
  }, []);

  const fetchFarmIDThroughFarmerID = async (farmerID: number) => {
    if(typeof window !== "undefined"){
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farmID-by-farmerID/${farmerID}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: { farmID: number } = await response.json(); // Corrected type
        localStorage.setItem('farm_id', data.farmID.toString());
      } catch (error) {
        console.error("Failed to fetch:", error);
      }
    }
  };
  const fetchFarmTotalCows = async ()=>{
    if(typeof window !== "undefined"){
      try{
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-farm-total-cows/farm/${localStorage.getItem("farm_id")}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setTotalCows(data.totalCows);
      }catch(e){
        console.error("Error fetching farm total cows", e);
      }
    }
  };

  const fetchFarmTotalMilk = async ()=>{
   if(typeof window !== "undefined"){
    try{
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-farm-total-milk/farm/${localStorage.getItem("farm_id")}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setTotalMilk(data.totalMilkProduction);
    }catch(e){
      console.error("Error fetching farm total cows", e);
    }
   }
  };


  return (
    <div className="bg-white font-sans leading-normal tracking-normal">
      <div className="flex flex-no-wrap">
        {/* Sidebar */}
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>

        {/* Main content */}
        <div className="flex-grow bg-white p-6">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Farmer Dashboard
            </h1>
            <div className="flex items-center">
              <input
                type="text"
                className="p-2 border rounded mr-4 text-gray-900"
                placeholder="Search for anything..."
              />
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                <img
                    src={userImage}
                    width={32}
                    height={32}
                    className="rounded-full"
                    alt="User"
                  />
                  <span className="font-medium text-gray-900">
                      {userName}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card items */}
            {[
              {
                icon: <FcConferenceCall className="text-blue-500 mb-2" size={32} />,
                value: totalCows !== null ? totalCows.toString() : "Loading...",
                label: "Total Cows",
              },
              {
                icon: <FcPaid className="text-green-500 mb-2" size={32} />,
                value: totalMilk !== null ? totalMilk.toString() + " Liters": "Loading...",
                label: "Total Milk Production",
              },
              {
                icon: <FcSalesPerformance className="text-red-500 mb-2" size={32} />,
                value: "945",
                change: "↓ 10%",
                label: "Active IoT Users",
              },
              {
                icon: <FcPieChart className="text-yellow-500 mb-2" size={32} />,
                value: "102",
                change: "↑ 2%",
                label: "Total of Farms & Cows",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="bg-gray-50 p-6 rounded-lg shadow hover:bg-gray-100 transition"
              >
                {item.icon}
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-gray-900">
                    {item.value}
                  </span>
                </div>
                <p className="mt-1 text-gray-700">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-lg shadow">
              <CowHealthBarChart />
            </div>

            <div className="bg-gray-50 p-6 rounded-lg shadow">
              <MilkLineChart />
            </div>
            <div className="bg-gray-50 p-6 rounded-lg shadow">
              <CowEntryBarChart />
            </div>
            <div className="bg-gray-50 p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4 text-gray-800">
                Geofencing Areas
              </h2>
              <div className="flex items-center justify-between mb-4">
                <span className="font-medium text-gray-800">All</span>
              </div>
              <div className="relative h-3/5">
                <Image
                  className="absolute inset-0 w-full h-full object-cover rounded-lg"
                  src={geofence}
                  alt={""}
                />
              </div>
              <div className="flex justify-between mt-4">
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-800">40</p>
                  <p className="text-gray-600">Block A</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-800">26</p>
                  <p className="text-gray-600">Block B</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-800">35</p>
                  <p className="text-gray-600">Block C</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-800">15</p>
                  <p className="text-gray-600">Block D</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FarmOwnerDashboard;
