import React from 'react';
import Logo from "@/assets/cowsyncLogo.png"
import SocialX from "@/assets/landingPageAssests/social-x.svg";
import SocialInsta from "@/assets/landingPageAssests/social-insta.svg";
import Sociallinkdin from "@/assets/landingPageAssests/social-linkedin.svg";
import SocialPin from "@/assets/landingPageAssests/social-pin.svg";
import SocialYoutube from "@/assets/landingPageAssests/social-youtube.svg";

import Image from 'next/image';

const Footer = () => {
  return (
    <footer className='bg-black text-[#BCBCBC] text-sm py-10 text-center'>
      <div className="container">
        <div className="inline-flex relative before:content-[''] before:w-full before:top-2 before:bottom-0 before:blur  before:absolute  ">
          
        <Image src={Logo} alt="Logo" width={40}  className='relative' />
        
        </div>
        <h2 className='justify-evenly  flex flex-col font-bold'>COWSYNC</h2>
        <nav className='flex flex-col gap-6 mt-6 md:flex-row md:justify-center'>
          <a href="#">About</a>
          <a href="#">Features</a>
          <a href="#">Customers</a>
          <a href="#">Pricing</a>
          <a href="#">Help</a>
          <a href="#">Terms & Conditions</a>
        </nav>
      </div>
      <div className="flex justify-center gap-6 mt-6">
      <SocialX/>
      <SocialInsta/>
      <Sociallinkdin/>
      <SocialPin/>
      <SocialYoutube/>
      </div>
        <p className='mt-6'>&copy; 2024 COWSYNC. All rights reserved.</p>

    
    </footer>
  );
}

export default Footer;
