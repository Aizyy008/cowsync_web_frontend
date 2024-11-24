"use client";
import React, { useState } from 'react';
import ArrowRight from "@/assets/landingPageAssests/arrow-right.svg";
import Logo from "@/assets/cowsyncLogo.png";
import Image from 'next/image';
import MenuIcon from "@/assets/landingPageAssests/menu.svg";
import CrossIcon from "@/assets/landingPageAssests/cross.svg";
import Link from 'next/link';


const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className='sticky top-0 backdrop-blur-sm z-20 '>
      {/* Top Notification Bar */}
      <div className='flex justify-center items-center py-3 bg-black text-white text-sm gap-3'>
        <p className='text-white/60 hidden md:block'>Streamline your workflow and boost your productivity</p>
        <div className='inline-flex gap-1 items-center'>
          <Link href="../Signup">Sign Up Now for Free</Link>
          <ArrowRight className="h-4 w-4 inline-flex" />
        </div>
      </div>

      {/* Navbar */}
      <div>
        <div className="py-5">
          <div className="container">
            <div className='flex items-center justify-between '>
              {/* Logo */}
              <a href='#hero'>
              <div className='inline-flex'>
                <Image src={Logo} alt="COWSYNC" height={40} width={40} />
                <h2  className='ml-4 flex flex-col justify-center font-extrabold'>COWSYNC</h2>
              </div>
              </a>

              {/* Mobile Menu Icon */}
              <div className='md:hidden' onClick={toggleMenu}>
                {isMenuOpen ? (
                  <CrossIcon className="h-5 w-5 " /> // Menu to hide menu
                ) : (
                  <MenuIcon className="h-5 w-5" /> // Menu icon to open menu
                )}
              </div>

              {/* Desktop Nav Links */}
              <nav className='hidden md:flex gap-6 text-black/60 items-center'>
                <a href='#about'>About us</a>
                <a href='#features'>Features</a>
                <a href='#pricing'>Pricing</a>
                <a href='#blogs'>Blogs</a>
                <a href='#ourteam'>Our Team</a>
                <a href="#help">Contact us</a>
                <Link href="../Login" className='btn btn-primary'>Login</Link>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className='md:hidden  sticky top-0 backdrop-blur-sm  text-black'>
          <nav className='flex flex-col items-center   p-4 gap-4'>
            <a href='#about' className='text-sm'>About us</a>
            <a href='#features' className='text-sm'>Features</a>
            <a href='#customers' className='text-sm'>Pricing</a>
            <a href='#' className='text-sm'>Blogs</a>
            <a href='#' className='text-sm'>Our Team</a>
            <a href='#help' className='text-sm'>Contact Us</a>
            <Link href="../Login" className='text-sm text-blue-600'>Login</Link>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Header;