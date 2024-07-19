import React from 'react';
import { User } from '../../../types/types';

interface ViewUserModalProps {
  user: User;
  onClose: () => void;
}

const ViewUser: React.FC<ViewUserModalProps> = ({ user, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl mb-4">User Details</h2>
        <div className="mb-4">
          <img src={user.image} alt={user.gender} className="w-16 h-16 object-cover rounded-full mx-auto" />
        </div>
        <div className="mb-4">
          <strong>ID:</strong> {user.id}
        </div>
        <div className="mb-4">
          <strong>Full Name:</strong> {user.fullName}
        </div>
        <div className="mb-4">
          <strong>Role:</strong> {user.role}
        </div>
        <div className="mb-4">
          <strong>Email:</strong> {user.email}
        </div>
        <div className="mb-4">
          <strong>Phone No:</strong> {user.phoneNo ? user.phoneNo.toString() : ''}
        </div>
        <div className="mb-4">
          <strong>Status:</strong> {user.status ? 'Active' : 'Inactive'}
        </div>
        <div className="mb-4">
          <strong>Date Of Registration:</strong> {user.dateOfRegistration}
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
