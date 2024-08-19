"use client";
import AdminSidebar from '../../components/AdminSidebar';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Link from 'next/link';
import {User} from "../../types/types";



const AdminSetting: React.FC = () => {
  
  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <AdminSidebar />
      <div className="flex flex-col w-full">
        <Header pageName='Settings'/>
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 ">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Account Settings</h1>
            <h2 className="text-lg mb-8">Hello, {typeof window !== "undefined" && localStorage.getItem("user_fullname")}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8 p-4">
            <Link href="../AdminEditInfo"
              className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 block">
                <h3 className="font-semibold mb-2">Edit info</h3>
                <p>Provided personal details and Update your password and secure your account</p>
              
            </Link>
            <Link href="/account/login-security"
               className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 block">
                <h3 className="font-semibold mb-2">Login & security</h3>
                <p>Update your password and secure your account</p>
              
            </Link>
            <Link href="/account/payments-payouts"
               className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 block">
                <h3 className="font-semibold mb-2">Payments & payouts</h3>
                <p>Review payments, payouts, coupons, and gift cards</p>
              
            </Link>
            <Link href="/account/global-preferences"
               className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 block">
                <h3 className="font-semibold mb-2">Global preferences</h3>
                <p>Set your default language, currency, and timezone</p>
              
            </Link>
            <Link href="/account/notifications"
               className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 block">
                <h3 className="font-semibold mb-2">Notifications</h3>
                <p>Choose notification preferences and how you want to be contacted</p>
              
            </Link>
            <Link href="/account/help"
               className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 block">
                <h3 className="font-semibold mb-2">Help</h3>
                <p>Manage your personal data, connected services, and data sharing settings</p>
              
            </Link>
          </div>
          <div className="mt-8 text-center">
            <p>Need to deactivate your account?</p>
            <a href="#" className="text-blue-500 hover:underline">Take care of that now</a>
          </div>
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default AdminSetting;
