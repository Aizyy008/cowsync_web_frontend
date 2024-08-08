"use client";
import React, { useCallback, useState, useEffect } from "react";
import { FcPieChart } from "react-icons/fc";
import { MdPeople, MdAttachMoney, MdSensors, MdStore } from "react-icons/md";
import { FaArrowUp, FaArrowDown } from "react-icons/fa";
import AdminSidebar from "@/components/AdminSidebar";
import { MyPieChart } from "../../components/charts/MyPieChart";
import { MyBarChart } from "../../components/charts/MyBarChart";
import { MyRadarChart } from "../../components/charts/MyRadarChart";
import { SystemUsageChart } from "../../components/charts/SystemUsageChart";
import noImage from "../../assets/no-image.png";
const AdminDashboard: React.FC = () => {
  const [totalUsers, setTotalUsers] = useState<number | null>(null);
  const [totalFarms, setTotalFarms] = useState<number | null>(null);
  const [totalShops, setTotalShops] = useState<number | null>(null);

  const [currentFarmCount, setCurrentFarmCount] = useState(0);
  const [previousFarmCount, setPreviousFarmCount] = useState(0);
  const [percentageChange, setPercentageChange] = useState(0);
  const [changeStatus, setChangeStatus] = useState("");

  const [currentShopCount, setCurrentShopCount] = useState(0);
  const [previousShopCount, setPreviousShopCount] = useState(0);
  const [shopPercentageChange, setShopPercentageChange] = useState(0);
  const [shopChangeStatus, setShopChangeStatus] = useState("");

  const [currentUserCount, setCurrentUserCount] = useState(0);
  const [previousUserCount, setPreviousUserCount] = useState(0);
  const [userPercentageChange, setUserPercentageChange] = useState(0);
  const [userChangeStatus, setUserChangeStatus] = useState("");


  const [overallRevenue, setOverallRevenue] = useState<number | null>(null);
  const [overallRevenueTrend, setOverallRevenueTrend] = useState("");
  const [overallRevenueChange, setOverallRevenueChange] = useState(0);

  const [totalDevicesSold, setTotalDevicesSold] = useState<number | null>(null);
  const [totalDevicesSoldChange, setTotalDevicesSoldChange] = useState("");
  const [totalDevicesSoldPercentageChange, setTotalDevicesSoldPercentageChange] = useState(0);


  const [userImage, setUserImage] = useState<string>(noImage.src);
  const [userFullName, setUserFullName] = useState<string>("");


  // // Only render content after data is loaded
  // if (totalUsers === null || totalFarms === null || totalShops === null) {
  //   return <div>Loading...</div>;
  // }


  useEffect(() => {
    getTotalUsers();
    getOverallRevenue();
    getTotalFarms();
    getTotalShops();

    checkUserStats();
    checkFarmStats();
    checkShopStats();
    checkOverallRevenueStats();
    checkTotalDevicesSoldStatistics();
    if (typeof window !== "undefined") {
      setUserImage((process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL || "") + (localStorage.getItem("user_image") || noImage.src));
      setUserFullName(localStorage.getItem("user_fullname") || "");
    }
  }, []);

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value);
  }, []);


  const getOverallRevenue = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-overall-revenue/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setOverallRevenue(data.total_combined_revenue);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const checkOverallRevenueStats = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-overall-revenue-statistics/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setOverallRevenueTrend(data.trend);
      setOverallRevenueChange(data.percentage_change);
    } catch (e) {
      console.error("Error:", e);
    }
  };
  const getTotalUsers = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-total-users/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setTotalUsers(data.total_users);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const checkUserStats = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-user-statistics/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setCurrentUserCount(data.current_user_count);
      setPreviousUserCount(data.previous_user_count);
      setUserPercentageChange(data.percentage_change);
      setUserChangeStatus(data.trend);

    } catch (error) {
      console.error("Error:", error);
    }
  };

  const getTotalFarms = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-total-farms/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setTotalFarms(data.total_farms);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const checkFarmStats = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farms-statistics/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setCurrentFarmCount(data.current_farm_count);
      setPreviousFarmCount(data.previous_farm_count);
      setPercentageChange(data.percentage_change);
      setChangeStatus(data.change_status);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const getTotalShops = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-total-shops/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setTotalShops(data.total_shops);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const checkShopStats = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-shops-statistics/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setCurrentShopCount(data.current_shop_count);
      setPreviousShopCount(data.previous_shop_count);
      setShopPercentageChange(data.percentage_change);
      setShopChangeStatus(data.change_status);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const checkTotalDevicesSoldStatistics = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-total-devices/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setTotalDevicesSold(data.total_devices_sold);
      setTotalDevicesSoldChange(data.trend);
      setTotalDevicesSoldPercentageChange(data.percentage_change);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // Determine color and arrow based on changeStatus
  const isIncrease = changeStatus === 'increase';
  const arrowIcon = isIncrease ? <FaArrowUp className="text-green-500" /> : <FaArrowDown className="text-red-500" />;
  const changeColor = isIncrease ? "text-green-500" : "text-red-500";
  const farmChangeText = `${percentageChange}%`;

  const shopIsIncrease = shopChangeStatus === 'increase';
  const shopArrowIcon = shopIsIncrease ? <FaArrowUp className="text-green-500" /> : <FaArrowDown className="text-red-500" />;
  const shopChangeColor = shopIsIncrease ? "text-green-500" : "text-red-500";
  const shopChangeText = `${shopPercentageChange}%`;

  const userIsIncrease = userChangeStatus === 'increase';
  const userArrowIcon = userIsIncrease ? <FaArrowUp className="text-green-500" /> : <FaArrowDown className="text-red-500" />;
  const userChangeColor = userIsIncrease ? "text-green-500" : "text-red-500";
  const userChangeText = `${userPercentageChange}%`;

  const revenueIsIncrease = overallRevenueTrend === "increase";
  const revenueArrowIcon = revenueIsIncrease ? <FaArrowUp className="text-green-500" /> : <FaArrowDown className="text-red-500" />;
  const revenueChangeColor = revenueIsIncrease ? "text-green-500" : "text-red-500";
  const revenueChangeText = `${overallRevenueChange}%`;

  const devicesIsIncrease = totalDevicesSoldChange === "increase";
  const devicesArrowIcon = devicesIsIncrease ? <FaArrowUp className="text-green-500" /> : <FaArrowDown className="text-red-500" />;
  const devicesChangeColor = devicesIsIncrease ? "text-green-500" : "text-red-500";
  const devicesChangeText = `${totalDevicesSoldPercentageChange}%`;

  return (
    <div className="bg-white font-sans leading-normal tracking-normal">
      <div className="flex flex-no-wrap">
        {/* Sidebar */}
        <div className="sticky top-0 h-screen">
          <AdminSidebar />
        </div>

        {/* Main content */}
        <div className="flex-grow bg-white p-6">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <div className="flex items-center">
              <input
                type="text"
                className="p-2 border rounded mr-4 text-gray-900"
                placeholder="Search for anything..."
                onChange={handleSearch}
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
                    {userFullName}
                  </span>
                </div>

              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Card items */}
            {[
              {
                icon: <MdPeople className="text-blue-500 mb-2" size={32} />,
                value: totalUsers !== null ? totalUsers.toString() : "Loading...",
                change: userChangeText,
                label: "Total Users",
              },
              {
                icon: <MdAttachMoney className="text-green-500 mb-2" size={32} />,
                value: overallRevenue !== null ? overallRevenue.toString() + " Pkr" : "Loading...",
                change: revenueChangeText, // Placeholder, you can update this if needed
                label: "Total Revenue",
              },
              {
                icon: <MdSensors className="text-red-500 mb-2" size={32} />,
                value: totalDevicesSold !== null ? totalDevicesSold.toString() : "Loading...",
                change: devicesChangeText, // Placeholder, you can update this if needed
                label: "Active IOT Devices",
              },
              {
                icon: <FcPieChart className="text-yellow-500 mb-2" size={32} />,
                value: totalFarms !== null ? totalFarms.toString() : "Loading...",
                change: farmChangeText,
                label: "Total Farms",
              },
              {
                icon: <MdStore className="text-indigo-500 mb-2" size={32} />,
                value: totalShops !== null ? totalShops.toString() : "Loading...",
                change: shopChangeText,
                label: "Total Shops",
              },
            ].map((card, index) => (
              <div
                key={index}
                className="bg-white shadow-lg rounded-lg p-4 flex flex-col items-center justify-center"
              >
                {card.icon}
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {card.value}
                </h2>
                <div className="flex items-center space-x-1">
                  {card.label === "Total Farms" && arrowIcon}
                  {card.label === "Total Shops" && shopArrowIcon}
                  {card.label === "Total Users" && userArrowIcon}
                  {card.label === "Total Revenue" && revenueArrowIcon}
                  {card.label === "Active IOT Devices" && devicesArrowIcon}
                  <span className={`text-lg ${card.label === "Total Farms" ? changeColor : card.label === "Total Shops" ? shopChangeColor : card.label == "Total Users" ? userChangeColor : card.label == "Total Revenue" ? revenueChangeColor : devicesChangeColor}`}>
                    {card.change}
                  </span>
                </div>
                <p className="text-gray-500">{card.label}</p>
              </div>
            ))}
          </div>

          {/* Additional content */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white shadow-lg rounded-lg p-4">
              <MyPieChart />
            </div>
            <div className="bg-white shadow-lg rounded-lg p-4">
              <SystemUsageChart />
            </div>
          </div>
          <div className="mt-8 bg-gray-50 p-6 rounded-lg shadow">
            <MyBarChart />
          </div>
          <div className=" w-auto content-center mt-8 bg-gray-50 p-6 rounded-lg shadow">
            <MyRadarChart />
          </div>
        </div>
      </div>
    </div>
  )
};

export default AdminDashboard;
