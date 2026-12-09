'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import FarmOwnerDashboard from './FarmOwnerDashboard';
import dynamic from 'next/dynamic';
const Lottie = dynamic(() => import('lottie-react'), { ssr: false });
import loadingAnimationData from '../../assets/loading-animation.json';
const Page = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true); // To handle loading state while checking

  useEffect(() => {
    if (typeof window !== "undefined") {
      const checkUserStatus = async () => {
        try {
          // Check if JWT token exists in localStorage
          const token = localStorage.getItem('jwt');
          const userRole = localStorage.getItem('user_role');
          const userId = localStorage.getItem('login_user_id');

          // If no token or role is not farm owner, redirect to login page
          if (!token || userRole !== 'Farmer') {
            router.push('/Login');
            return;
          }

          // API call to check if user is blocked
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-user-block-status/${userId}/`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          });

          const data = await response.json();
          const { is_blocked } = data; // Access is_blocked directly

          // If user is blocked, redirect to the blocked page
          if (is_blocked) {
            router.push('/BlockedPage');
          } else {
            // User is authenticated and not blocked, proceed with rendering the FarmOwnerDashboard component
            setIsLoading(false);
          }
        } catch (error) {
          console.error('Error checking user status:', error);
          router.push('/Login'); // Redirect to login if any error occurs
        }
      };
      checkUserStatus();
    }
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <Lottie
          animationData={loadingAnimationData}
          loop={true}
          autoplay={true}
          style={{ width: '400px', height: '400px' }} // Customize size as needed
        />
      </div>
    )
  }

  return (
    <div>
      <FarmOwnerDashboard />
    </div>
  );
}

export default Page;
