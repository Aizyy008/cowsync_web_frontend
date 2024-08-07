"use client";
import { CustomButtonProps } from '@/types/types';
import React from 'react';

const CustomButton: React.FC<CustomButtonProps> = ({ title, containerStyles, handleClick, btnType = "button" }) => {
  return (
    <button 
      type={btnType}
      className={`p-2 rounded shadow liquid-button ${containerStyles}`}
      onClick={handleClick}
    >
      <span>{title}</span>
    </button>
  );
}

export default CustomButton;
