import React from 'react';
import { User } from '../../../types/types';
import noImage from "../../../assets/no-user-image.png";
import Image from 'next/image';

interface ViewUserModalProps {
  user: User;
  onClose: () => void;
}

const formatDateTime = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

const ViewUser: React.FC<ViewUserModalProps> = ({ user, onClose }) => {
  return (
    <div className="fixed inset-0 flex  items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all w-[950px]  p-6 mt-2 mb-2">
      <span
        className=" absolute top-2 right-2 cursor-pointer text-gray-600 text-2xl"
        onClick={onClose} 
      >
        &times;
      </span>
        <h2 className="text-2xl text-center mb-4">User Details</h2>
        <div className="mb-4">
        <img 
            src={user.user_image_url != null ?  user.user_image_url : noImage.src}

            alt={user.first_name + " " + user.last_name} 
            className="w-16 h-16 object-cover rounded-full mx-auto" 
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-4 mt-4 ">
        <div className="flex-inline ">
            <strong>ID:</strong>
            <span>{user.id}</span>
          </div>
          <div className="flex-inline ">
            <strong>Full Name:</strong>
            <span>{user.first_name + " " + user.last_name}</span>
          </div>
          <div className="flex-inline ">
            <strong>Username:</strong>
            <span>{user.username}</span>
          </div>
          <div className="flex-inline ">
            <strong>Role:</strong>
            <span>{user.role}</span>
          </div>
          <div className="flex-inline ">
            <strong>Email:</strong>
            <span>{user.email ? user.email : "N/A"}</span>
          </div>
          <div className="flex-inline ">
            <strong>Phone No:</strong>
            <span>{user.contact_no ? user.contact_no.toString() : 'N/A'}</span>
          </div>
          
          <div className="flex-inline ">
            <strong>Is Verified:</strong>
            <span>{user.is_verified ? 'Yes' : 'No'}</span>
          </div>
          <div className="flex-inline ">
            <strong>Is Admin:</strong>
            <span>{user.is_superuser ? 'Yes' : 'No'}</span>
          </div>
          <div className="flex-inline ">
            <strong>Is Staff:</strong>
            <span>{user.is_staff ? 'Yes' : 'No'}</span>
          </div>
          <div className="flex-inline ">
            <strong>Date of registration:</strong>
            <span>{formatDateTime(user.date_of_registration)}</span>
          </div>
          <div className="flex-inline ">
            <strong>Last Login:</strong>
            <span>{formatDateTime(user.last_login!)}</span>
          </div>
        </div>
        <div className="flex justify-center">
      <button
        onClick={onClose}
        className="bg-blue-600 text-white font-medium px-4 py-2 rounded-lg mt-6 transition duration-200 hover:bg-blue-700 shadow-md"
      >
        Close
      </button>
    </div>
      </div>
    </div>
  );
};

export default ViewUser;
