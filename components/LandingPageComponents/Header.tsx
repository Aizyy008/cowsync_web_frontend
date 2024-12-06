"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import ArrowRight from "@/assets/landingPageAssests/arrow-right.svg";
import Logo from "@/assets/cowsyncLogo.png";
import Image from 'next/image';
import MenuIcon from "@/assets/landingPageAssests/menu.svg";
import CrossIcon from "@/assets/landingPageAssests/cross.svg";
import Link from 'next/link';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleSectionNavigation = (section: string) => {
    // Close mobile menu if open
    setIsMenuOpen(false);

    // Check if we're on the landing page
    if (typeof window !== 'undefined' && window.location.pathname === '/') {
      // If on landing page, use hash navigation
      window.location.hash = section;
    } else {
      // If on another page, redirect to landing page with hash
      router.push(`/#${section}`);
    }
  };

  return (
    <header className='sticky top-0 backdrop-blur-sm z-20'>
      {/* Top Notification Bar */}
      <div className='flex justify-center items-center py-3 bg-black text-white text-sm gap-3'>
        <p className='text-white/60 hidden md:block'>Streamline your workflow and boost your productivity</p>
        <div className='inline-flex gap-1 items-center'>
          <Link href="/Signup">Sign Up Now for Free</Link>
          <ArrowRight className="h-4 w-4 inline-flex" />
        </div>
      </div>

      {/* Navbar */}
      <div>
        <div className="py-5">
          <div className="container">
            <div className='flex items-center justify-between'>
              {/* Logo */}
              <div onClick={() => handleSectionNavigation('hero')} className='cursor-pointer inline-flex'>
                <Image src={Logo} alt="COWSYNC" height={40} width={40} />
                <h2 className='ml-4 flex flex-col justify-center font-extrabold'>COWSYNC</h2>
              </div>

              {/* Mobile Menu Icon */}
              <div className='md:hidden' onClick={toggleMenu}>
                {isMenuOpen ? (
                  <CrossIcon className="h-5 w-5" /> // Menu to hide menu
                ) : (
                  <MenuIcon className="h-5 w-5" /> // Menu icon to open menu
                )}
              </div>

              {/* Desktop Nav Links */}
              <nav className='hidden md:flex gap-6 text-black/60 items-center'>
                <button onClick={() => handleSectionNavigation('about')}>About us</button>
                <button onClick={() => handleSectionNavigation('features')}>Features</button>
                <button onClick={() => handleSectionNavigation('pricing')}>Pricing</button>
                <button onClick={() => handleSectionNavigation('blogs')}>Blogs</button>
                <button onClick={() => handleSectionNavigation('ourteam')}>Our Team</button>
                <button onClick={() => handleSectionNavigation('help')}>Contact us</button>
                <Link href="/Login" className='btn btn-primary'>Login</Link>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className='md:hidden sticky top-0 backdrop-blur-sm text-black'>
          <nav className='flex flex-col items-center p-4 gap-4'>
            <button onClick={() => handleSectionNavigation('about')} className='text-sm'>About us</button>
            <button onClick={() => handleSectionNavigation('features')} className='text-sm'>Features</button>
            <button onClick={() => handleSectionNavigation('customers')} className='text-sm'>Pricing</button>
            <button onClick={() => handleSectionNavigation('blogs')} className='text-sm'>Blogs</button>
            <button onClick={() => handleSectionNavigation('ourteam')} className='text-sm'>Our Team</button>
            <button onClick={() => handleSectionNavigation('help')} className='text-sm'>Contact Us</button>
            <Link href="/Login" className='text-sm text-blue-600'>Login</Link>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Header;