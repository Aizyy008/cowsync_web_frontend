import React from 'react';
import { User } from '../../../types/types';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';

interface UserItemProps {
  user: User;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
  isSelected: boolean;
  onSelect: () => void;
}

const UserItem: React.FC<UserItemProps> = ({ user, onEdit, onDelete, onView, isSelected, onSelect }) => {
  return (
    <tr className="bg-white">
      <td className="p-4 border border-gray-300 text-center">
        <input type="checkbox" checked={isSelected} onChange={onSelect} className="form-checkbox h-4 w-4" />
      </td>
      <td className="p-4 border border-gray-300 text-center">
        <img src={user.image} alt={user.gender} className="w-16 h-16 object-cover rounded-full mx-auto" />
      </td>
      <td className=" border border-gray-300 text-center">{user.id}</td>
      <td className="p-4 border border-gray-300 text-center">{user.fullName}</td>
      <td className="p-4 border border-gray-300 text-center">{user.role}</td>
      <td className="p-4 border border-gray-300 text-center">{user.email}</td>
      <td className="p-4 border border-gray-300 text-center">{user.phoneNo ? user.phoneNo.toString() : ''}</td>
      <td className="p-4 border border-gray-300 text-center">{user.status ? 'Active' : 'Inactive'}</td>
      <td className="p-4 border border-gray-300 text-center">{user.dateOfRegistration}</td>
      <td className="p-4 border border-gray-300 text-center">
        <button onClick={onView} className="text-blue-500 hover:text-blue-700 mr-2">
          <FaEye />
        </button>
        <button onClick={onEdit} className="text-green-500 hover:text-green-700 mr-2">
          <FaEdit />
        </button>
        <button onClick={onDelete} className="text-red-500 hover:text-red-700">
          <FaTrash />
        </button>
      </td>
    </tr>
  );
};

export default UserItem;
