import React from 'react';
import { User } from '../../../types/types';
import noImage from "../../../assets/no-user-image.png";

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
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl text-center mb-4">User Details</h2>
        <div className="mb-4">
          <img 
            src={user.user_image_url != null ?  user.user_image_url : noImage.src}

            alt={user.first_name + " " + user.last_name} 
            className="w-16 h-16 object-cover rounded-full mx-auto" 
          />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {user.id}
        </div>
        <div className="mb-4">
          <strong>Full Name:</strong> {user.first_name + " " + user.last_name}
        </div>
        <div className="mb-4">
          <strong>Username:</strong> {user.username}
        </div>
        <div className="mb-4">
          <strong>Role:</strong> {user.role}
        </div>
        <div className="mb-4">
          <strong>Email:</strong> {user.email  ? user.email : "N/A"}
        </div>
        <div className="mb-4">
          <strong>Phone No:</strong> {user.contact_no ? user.contact_no.toString() : 'N/A'}
        </div>
        <div className="mb-4">
          <strong>Date of registration:</strong> {formatDateTime(user.date_of_registration)}
        </div>
        <div className="mb-4">
          <strong>Is Verified:</strong> {user.is_verified ? 'Yes' : 'No'}
        </div>
        <div className="mb-4">
          <strong>Is Admin:</strong> {user.is_superuser ? 'Yes' : 'No'}
        </div>
        <div className="mb-4">
          <strong>Is Staff:</strong> {user.is_staff ? 'Yes' : 'No'}
        </div>
        <div className="mb-4">
          <strong>Last Login:</strong> {formatDateTime(user.last_login!)}
        </div>
        <button
          onClick={onClose}
          className="bg-blue-500 text-white px-4 py-2 rounded mt-4"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ViewUser;
