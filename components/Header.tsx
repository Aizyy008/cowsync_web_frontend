import React from 'react';
import CustomButton from '../components/CustomButtons';

const Header: React.FC = () => {
  return (
    <div className="flex justify-between items-center p-4 border-b">
      <h1 className="text-2xl font-bold"> Records </h1>
      <div className="flex items-center space-x-4">
        <div className="relative">
          <CustomButton title="User" containerStyles="bg-gray-200 rounded-full" handleClick={() => {/* Handle user dropdown */}} />
        </div>
      </div>
    </div>
  );
};

export default Header;
