import React, { FormEvent, useState } from "react";
import Link from "next/link";
import { MdAddHomeWork, MdOutlineSettings, MdLogout } from "react-icons/md";
import { BsArrowLeftShort, BsChevronDown, BsShop } from "react-icons/bs";
import { RiAdminFill, RiDashboardFill, RiGpsFill, RiHealthBookFill, RiMedicineBottleLine } from "react-icons/ri";
import { GiMilkCarton, GiCow, GiFarmTractor } from "react-icons/gi";
import { TbReportAnalytics } from "react-icons/tb";
import { CgProfile } from "react-icons/cg";
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { MdQuestionAnswer } from 'react-icons/md'; // Import the question circle icon


const AdminSidebar = () => {
  const [open, setOpen] = useState(true);
  const [submenuStates, setSubmenuStates] = useState<{ [key: string]: boolean }>({});

  const router = useRouter();

  const handleLogout = async (e: FormEvent) => {
    e.preventDefault();
    console.log("Logout button clicked"); // Debugging
    alert("logout functionality called");

    if (typeof window !== "undefined") {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/logout/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        });

        if (response.status === 200) {
          console.log("Logout successful"); // Debugging
          Cookies.remove('jwt');
          localStorage.clear();
          toast.success("Logout successful! Redirecting to login page...", {
            autoClose: 3000, // 3 seconds
            onClose: () => window.location.replace('../Login'), // Redirect after the toast closes
          });
        } else {
          const errorData = await response.text();
          console.error('Logout error:', response.statusText, errorData);
          toast.error('Logout failed. Please try again.');
        }
      } catch (error) {
        console.error('Logout error: Please check your internet connection.', error);
        toast.error('Logout failed. Please check your internet connection.');
      }
    }
  };

  const toggleSubmenu = (title: string) => {
    setSubmenuStates((prevState) => ({
      ...prevState,
      [title]: !prevState[title],
    }));
  };
  const Menus = [
    { title: "Dashboard", path: "../AdminDashboard", icon: <RiDashboardFill className="text-indigo-400" />, spacing: true },
    { title: "User Oversight", path: "/UserRecords", icon: <MdAddHomeWork className="text-purple-400" />, spacing: true },
    { title: "Report & Analysis", path: "", icon: <RiGpsFill className="text-pink-400" />, spacing: true },
    {
      title: "Record Handling",
      icon: <GiMilkCarton className="text-blue-400" />,
      submenu: true,
      submenuItems: [
        { title: "Farm Management", path: "/FarmRecords", icon: <GiFarmTractor className="text-green-400" />, spacing: true },
        { title: "Shop Management", path: "../ShopRecords", icon: <BsShop className="text-green-400" />, spacing: true },
        { title: "Medicine Management", path: "/MedicineRecords", icon: <RiMedicineBottleLine className="text-green-400" />, spacing: true },
        {
          title: "Queries",
          path: "/Queries", // Adjust path to point to the correct page
          icon: <MdQuestionAnswer className="text-green-400" />, // Use the question circle icon
          spacing: true,
        }
      ],
    },
    { title: "Subscription Plan Management", path: "/SubscriptionPlanRecords", icon: <RiHealthBookFill className="text-rose-400" /> },
    { title: "Alert Generation", path: "", icon: <TbReportAnalytics className="text-red-400" /> },
    { title: "Veterinary Integration", path: "/VetDoctorRecords", icon: <CgProfile className="text-yellow-400" /> },
    {
      title: "Setting", path: "", icon: <MdOutlineSettings className="text-cyan-400" />,
      submenu: true,
      submenuItems: [
        { title: "Edit Profile", path: "/AdminEditInfo", icon: <RiAdminFill className="text-green-400" />, spacing: true },
      ],
    },
    { title: "Logout", onClick: handleLogout, icon: <MdLogout className="text-gray-400" /> }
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
                    onClick={() => menu.submenu && toggleSubmenu(menu.title)}  // Attach the submenu toggle to the whole menu item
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
                        className={`${submenuStates[menu.title] && "rotate-180"}`}
                      />
                    )}
                  </li>
                </Link>
              ) : (
                <li
                  className={`liquid-button text-white text-sm flex items-center gap-x-4 cursor-pointer p-2 rounded-md mt-2 ${menu.spacing ? "mt-14" : "mt-3"}`}
                  onClick={() => menu.submenu && toggleSubmenu(menu.title)}  // Attach the submenu toggle to the whole menu item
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
                      className={`${submenuStates[menu.title] && "rotate-180"}`}
                    />
                  )}
                </li>
              )}
              {menu.submenu && submenuStates[menu.title] && open && (
                <ul>
                  {menu.submenuItems.map((submenuItem, subIndex) => (
                    <Link href={submenuItem.path} key={subIndex} passHref>
                      <li
                        className={`text-white text-sm flex items-center gap-x-4 cursor-pointer p-2 rounded-md liquid-button`}
                      >
                        <span className="text-2xl ml-10 block float-left">
                          {submenuItem.icon}
                        </span>
                        <span className="text-base font-medium flex-1 duration-200">
                          {submenuItem.title}
                        </span>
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

export default AdminSidebar;
