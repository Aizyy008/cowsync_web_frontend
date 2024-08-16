import React, { useState, FormEvent } from "react";
import Link from "next/link";
import { MdAddHomeWork, MdOutlineSettings, MdLogout } from "react-icons/md";
import { BsArrowLeftShort, BsSearch, BsChevronDown } from "react-icons/bs";
import { RiDashboardFill, RiGpsFill, RiHealthBookFill } from "react-icons/ri";
import { GiMilkCarton, GiCow } from "react-icons/gi";
import { TbReportAnalytics } from "react-icons/tb";
import { CgProfile } from "react-icons/cg";
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';

const Sidebar = () => {
  const [open, setOpen] = useState(true);
  const [submenuOpen, setSubmenuOpen] = useState(true);
  const router = useRouter();
  
  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    alert("logout functionality called");
    if (typeof window !== "undefined") {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/logout/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include', // Ensure cookies (e.g., jwt) are sent with the request
        });

        if (response.ok) {
          // Remove JWT and other user-related data from cookies/localStorage
          Cookies.remove('jwt');
          localStorage.removeItem('jwt');
          localStorage.removeItem('FarmerUsername');
          localStorage.removeItem('FarmerPassword');
          localStorage.setItem('isAuthenticated', 'false');

          // Redirect to the login page after logout
          router.push('/Login');
        } else {
          const errorData = await response.text();
          console.error('Logout error:', response.statusText, errorData);
        }
      } catch (error) {
        console.error('Logout error: Please check your internet connection.', error);
      }
    }
  };

  const Menus = [
    { title: "Dashboard", path: "/AdminDashboard", icon: <RiDashboardFill className="text-indigo-400" />, spacing: true },
    { title: "User Oversight", path: "/UserRecords", icon: <MdAddHomeWork className="text-purple-400" />, spacing: true },
    { title: "Report & Analysis", path: "", icon: <RiGpsFill className="text-pink-400" />, spacing: true },
    {
      title: "Record Handling",
      icon: <GiMilkCarton className="text-blue-400" />,
      submenu: true,
      submenuItems: [
        { title: "Farm Management", path: "/FarmRecords" },
        { title: "Shop Management", path: "/ShopRecords" },
        { title: "Medicine Management", path: "/MedicineRecords" },
      ],
    },
    { title: "Subscription Plan Management", path: "/SubscriptionPlanRecords", icon: <RiHealthBookFill className="text-green-400" /> },
    { title: "Alert Generation", path: "", icon: <TbReportAnalytics className="text-red-400" /> },
    { title: "Veterinary Integration", path: "/VetDoctorRecords", icon: <CgProfile className="text-yellow-400" /> },
    { title: "Setting", path: "/AdminSetting", icon: <MdOutlineSettings className="text-cyan-400" /> },
    { title: "Logout", onClick: handleLogout, icon: <MdLogout className="text-gray-400" /> },
  ];

  return (
    <div className="flex min-h-screen" style={{ background: 'linear-gradient(to bottom, #0165b8, #0165b8)' }}>
      <div
        className={`min-h-screen p-5 ${open ? "w-72" : "w-20"} relative duration-300`}
        style={{ background: 'linear-gradient(to bottom, #0165b8, #0165b8)' }}
      >
        <BsArrowLeftShort
          className={`bg-white text-gray-800 text-3xl rounded-full absolute -right-3 top-9 border-2 border-gray-800 cursor-pointer ${!open && "rotate-180"}`}
          onClick={() => setOpen(!open)}
        />
        <div className="inline-flex items-center">
          <GiCow
            className={`bg-yellow-400 text-4xl rounded cursor-pointer block float-left mr-2 transition-transform duration-500 ${open && "rotate-[360deg]"}`}
          />
          <h1
            className={`text-white origin-left font-medium text-2xl transition-opacity duration-300 ${open ? "" : "scale-0"}`}
          >
            COWSYNC
          </h1>
        </div>

        <ul className="pt-5">
          {Menus.map((menu, index) => (
            <React.Fragment key={index}>
              {menu.path && !menu.onClick ? (
                <Link href={menu.path} passHref>
                  <li
                    className={`liquid-button text-white text-sm flex items-center gap-x-4 cursor-pointer p-2 rounded-md mt-2 ${menu.spacing ? "mt-14" : "mt-3"}`}
                  >
                    <span className="text-2xl block float-left">
                      {menu.icon ? menu.icon : <RiDashboardFill className="text-yellow-400" />}
                    </span>
                    <span
                      className={`text-base font-medium flex-1 duration-200 ${!open && "hidden"}`}
                    >
                      {menu.title}
                    </span>
                    {menu.submenu && open && (
                      <BsChevronDown
                        className={`${submenuOpen && "rotate-180"}`}
                        onClick={() => setSubmenuOpen(!submenuOpen)}
                      />
                    )}
                  </li>
                </Link>
              ) : (
                <li
                  onClick={menu.onClick}
                  className={`liquid-button text-white text-sm flex items-center gap-x-4 cursor-pointer p-2 rounded-md mt-2 ${menu.spacing ? "mt-14" : "mt-3"}`}
                >
                  <span className="text-2xl block float-left">
                    {menu.icon ? menu.icon : <RiDashboardFill className="text-yellow-400" />}
                  </span>
                  <span
                    className={`text-base font-medium flex-1 duration-200 ${!open && "hidden"}`}
                  >
                    {menu.title}
                  </span>
                  {menu.submenu && open && (
                    <BsChevronDown
                      className={`${submenuOpen && "rotate-180"}`}
                      onClick={() => setSubmenuOpen(!submenuOpen)}
                    />
                  )}
                </li>
              )}
              {menu.submenu && submenuOpen && open && (
                <ul>
                  {menu.submenuItems.map((submenuItem, subIndex) => (
                    <Link href={submenuItem.path} key={subIndex} passHref>
                      <li
                        className={`text-white text-sm flex items-center gap-x-4 cursor-pointer p-2 rounded-md liquid-button`}
                      >
                        {submenuItem.title}
                      </li>
                    </Link>
                  ))}
                </ul>
              )}
            </React.Fragment>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
