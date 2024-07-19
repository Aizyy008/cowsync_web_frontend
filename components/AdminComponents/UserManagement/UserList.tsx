import React from 'react';
import UserItem from '../../AdminComponents/UserManagement/UserItem';
import { User } from '../../../types/types';
import CustomButton from '../../CustomButtons';

interface UserListProps {
  user: User[];
  editUser: (user: User) => void;
  deleteUser: (id: string) => void;
  viewUser: (user: User) => void;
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
    <div className="overflow-x-auto ">
      <table className="min-w-full bg-white border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-4 border border-gray-300">Select</th>
            <th className="p-4 border border-gray-300">Image</th>
            <th className="p-4 border border-gray-300">ID</th>
            <th className="p-4 border border-gray-300">Full Name</th>
            <th className="p-4 border border-gray-300">Role</th>
            <th className="p-4 border border-gray-300">Email</th>
            <th className="p-4 border border-gray-300">PhoneNo</th>
            <th className="p-4 border border-gray-300">Status</th>
            <th className="p-4 border border-gray-300">Date Of Registration</th>
            <th className="p-4 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {user.map((user) => (
            <UserItem
              key={user.id}
              user={user}
              onEdit={() => editUser(user)}
              onDelete={() => deleteUser(user.id)}
              onView={() => viewUser(user)}
              isSelected={selectedRows.includes(user.id)}
              onSelect={() => handleSelectRow(user.id)}
            />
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
            disabled={currentPage === 1} // Pass the disabled prop here
          />
          <CustomButton
            title="Next"
            containerStyles="bg-gray-500 text-white p-2 rounded"
            handleClick={nextPage}
            disabled={currentPage === totalPages} // Pass the disabled prop here
          />
        </div>
      </div>
    </div>
  );
};

export default UserList;
