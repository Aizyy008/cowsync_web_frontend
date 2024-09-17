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
import noUserImage from "../../assets/no-user-image.png";
import Header from './../../components/Header';
import { Check } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const FarmOwnerDashboard = () => {

  const [totalCows, setTotalCows] = useState<number | null>(null);
  const [totalMilk, setTotalMilk] = useState<number | null>(null);
  const [userImage, setUserImage] = useState<string>(noUserImage.src);
  const [userName, setUserName] = useState<string>("");
  const [totalFarms, setTotalFarms] = useState<number | null>(null);
  const [hasFarm, setHasFarm] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const farmerId = Number(localStorage.getItem("farmer_id"));
      const farmId = Number(localStorage.getItem("farm_id"));
      if (farmerId !== 0) {
        // Check if the farmer has any farm
        CheckIfFarmerHasAnyFarm(farmerId);
      }

      // Set user information
      setUserImage(localStorage.getItem("user_image_url") || noUserImage.src);
      setUserName(localStorage.getItem("user_fullname") || "");
    }
  }, []);

  useEffect(() => {
    if(typeof window !== "undefined"){
      if (hasFarm !== null) {

        if (!hasFarm) {
          // If the farmer has no farms, show the registration error message
          toast.error("Please register your farm", {
            position: "top-center",
            autoClose: 5000,
          });
        } else if (hasFarm) {
          const farmId = Number(localStorage.getItem("farm_id"));
          if (farmId === 0) {
            // If the farmer has farms but no farm is selected, show the selection error message
            toast.error("First select a farm to get statistics", {
              position: "top-center",
              autoClose: 5000,
            });
          } else {
            // Fetch statistics if a farm is selected
            fetchFarmTotalMilk();
            fetchFarmTotalCows();
            fetchFarmerTotalFarms();
          }
        }
      }
    }
  }, [hasFarm]); // This useEffect now runs when `hasFarm` changes

  const CheckIfFarmerHasAnyFarm = async (farmerID: number) => {
    if(typeof window !== "undefined"){
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-if-farmer-has-farm/${farmerID}/`);
        if (!response.ok) {
                  throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json(); // Corrected type
        setHasFarm(data.hasFarms);
      } catch (error) {
        console.error("Failed to fetch:", error);
      }
    }
  };
  const fetchFarmTotalCows = async ()=>{
    if(typeof window !== "undefined"){
      try{
        const response = await fetch(` ${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-farm-total-cows/farm/${localStorage.getItem("farm_id")}/`);
        if (!response.ok){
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

  const fetchFarmerTotalFarms = async() =>{
    // code to fetch farmer total farms
    if(typeof window !== "undefined"){
      try{
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-farmer-total-farms/${localStorage.getItem("farmer_id")}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log("Farmer total farms", data.totalFarms); // Corrected type
        setTotalFarms(data.totalFarms);
        // setTotalFarms(data.totalFarms); // Uncomment and use this line when you have the data available. This line is just a placeholder.  // This is a placeholder for the farmer's total farms. You'll need to replace this with your own logic to fetch and display the farmer's total farms.  // This line is just a placeholder. You'll need to replace this with your own logic to fetch and display the farmer's total farms.  //
      }catch(e){
        console.error("Error fetching farmer total farms", e);
      }
    }
  };


  return (
      <div className=" bg-white font-sans leading-normal tracking-normal">
      <div className="flex flex-no-wrap  ">
        <div className="sticky top-0 h-screen">
        <Sidebar />
        </div>
      
      <div className="flex flex-col w-full">
        <Header pageName="Farmer Dashboard"/>
        <div className="bg-gray-100 p-6 pt-0 flex-grow">

        

          <div className="mt-8 grid grid-cols-3  gap-6">
            {/* Card items */}
            {[
               {
                icon: <FcPieChart className="text-yellow-500 mb-2" size={32} />,
                value: totalFarms !== null ? totalFarms.toString(): "Loading...",
                label: "Total Farms",
              },
              {
                icon: <FcConferenceCall className="text-blue-500 mb-2" size={32} />,
                value: totalCows !== null ? totalCows.toString() : "Loading...",
                label: "Total Cows",
              },
              {
                icon: <FcPaid className="text-green-500 mb-2" size={32} />,
                value: totalMilk !== null ? totalMilk.toString() + " Liters": "Loading...",
                label: "Total Milk Production",
              }
             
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

    </div>
  );
}

export default FarmOwnerDashboard;