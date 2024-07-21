import React from 'react';
import { User } from '../../../types/types';
import { FaEdit, FaTrash, FaEye, FaExchangeAlt, FaAccusoft, FaShieldAlt } from 'react-icons/fa';
import CustomButton from '../../CustomButtons';
import noImage from '../../../assets/no-image.png';

interface UserListProps {
  user: User[];
  editUser: (user: User) => void;
  deleteUser: (id: number) => void;
  viewUser: (id:number) => void;
  selectedRows: string[];
  handleSelectRow: (id: string) => void;
  rowsPerPage: number;
  handleChangeRowsPerPage: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  totalItems: number;
  indexOfFirstItem: number;
  indexOfLastItem: number;
  currentPage: number;
  totalPages: number;
  nextPage: () => void;
  prevPage: () => void;
  handleBulkDelete: () => void;
}

const UserList: React.FC<UserListProps> = ({
  user,
  editUser,
  deleteUser,
  viewUser,
  selectedRows,
  handleSelectRow,
  rowsPerPage,
  handleChangeRowsPerPage,
  totalItems,
  indexOfFirstItem,
  indexOfLastItem,
  currentPage,
  totalPages,
  nextPage,
  prevPage,
  handleBulkDelete
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-4 border border-gray-300">Select</th>
            <th className="p-4 border border-gray-300">Image</th>
            <th className="p-4 border border-gray-300">ID</th>
            <th className="p-4 border border-gray-300">Full Name</th>
            <th className="p-4 border border-gray-300">Role</th>
            <th className="p-4 border border-gray-300">Email</th>
            <th className="p-4 border border-gray-300">Phone No</th>
            <th className="p-4 border border-gray-300">Admin Status</th>
            <th className="p-4 border border-gray-300">Date Of Registration</th>
            <th className="p-4 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {user.map((user) => (
            <tr key={user.id} className="bg-white">
              <td className="p-4 border border-gray-300 text-center">
                <input
                  type="checkbox"
                  checked={selectedRows.includes(user.id)}
                  onChange={() => handleSelectRow(user.id)}
                  className="form-checkbox h-4 w-4"
                />
              </td>
              <td className="p-4 border border-gray-300 text-center">
                <img src={user.user_image as string | null || noImage.src} alt={user.first_name + " " + user.last_name} className="w-16 h-16 object-cover rounded-full mx-auto" />
              </td>
              <td className="border border-gray-300 text-center">{user.id}</td>
              <td className="p-4 border border-gray-300 text-center">{user.first_name + " " + user.last_name}</td>
              <td className="p-4 border border-gray-300 text-center">{user.role}</td>
              <td className="p-4 border border-gray-300 text-center">{user.email ? user.email : "N/A"}</td>
              <td className="p-4 border border-gray-300 text-center">{user.contact_no ? user.contact_no.toString() : ''}</td>
              <td className="p-4 border border-gray-300 text-center">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-white ${user.is_superuser
                      ? 'bg-green-500'
                      : 'bg-red-500'
                    }`}
                >
                  {user.is_superuser ? 'Active' : 'Blocked'}
                </span>
              </td>

              <td className="p-4 border border-gray-300 text-center">
                {new Date(user.date_of_registration).toLocaleDateString()}
              </td>
              <td className="p-4 border border-gray-300 text-center">
                <button onClick={() => viewUser(Number(user.id))} className="text-blue-500 hover:text-blue-700 mr-2">
                  <FaEye />
                </button>
                <button onClick={() => editUser(user)} className="text-green-500 hover:text-green-700 mr-2">
                  <FaEdit />
                </button>
                <button onClick={() => deleteUser(Number(user.id))} className="text-red-500 hover:text-red-700">
                  <FaTrash />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div className="flex justify-between mt-4">
        <div>
          Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, totalItems)} of {totalItems} entries
        </div>
        <div className="flex space-x-2">
          <CustomButton
            title="Prev"
            containerStyles="bg-gray-500 text-white p-2 rounded"
            handleClick={prevPage}
            disabled={currentPage === 1}
          />
          <CustomButton
            title="Next"
            containerStyles="bg-gray-500 text-white p-2 rounded"
            handleClick={nextPage}
            disabled={currentPage === totalPages}
          />
        </div>
      </div>
    </div>
  );
};

export default UserList;