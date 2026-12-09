'use client';
import FarmRecord from '@/components/AdminComponents/FarmManagement/FarmRecord';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
const Lottie = dynamic(() => import('lottie-react'), { ssr: false });
import loadingAnimationData from '../../assets/loading-animation.json';

const Page = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const checkUserStatus = async () => {
        try {
          const token = localStorage.getItem('jwt');
          const role = localStorage.getItem('user_role');
          const user_id = localStorage.getItem('login_user_id');
  
          // Check if there is no token or if the role is neither 'Farmer' nor 'Admin'
          if (!token || (role !== 'Farmer' && role !== 'Admin')) {
            router.push('/Login');
            return;
          }
  
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-user-block-status/${user_id}/`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          });
  
          const data = await response.json();
          const { isBlocked } = data["is_blocked"];
  
          if (isBlocked) {
            router.push('/BlockedPage');
          } else {
            setIsLoading(false);
          }
        } catch (error) {
          console.error('Error checking user status:', error);
          router.push('/Login');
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
    <>
      <FarmRecord />
    </>
  );
}

export default Page;
