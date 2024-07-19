
import React from 'react';
import CowItem from './CowItem';
import { Cow } from '../../types/types';
import CustomButton from '../CustomButtons';

interface CowListProps {
  cows: Cow[];
  editCow: (cow: Cow) => void;
  deleteCow: (id: string) => void;
  selectedRows: string[];
  viewCow: (cow: Cow) => void;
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

const CowList: React.FC<CowListProps> = ({ cows, editCow, deleteCow,selectedRows,viewCow,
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
  handleBulkDelete }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white border-collapse">
        <thead>
        <tr className="bg-gray-100">
            <th className="p-4 border border-gray-300">Select</th>
            <th className="p-4 border border-gray-300">Image</th>
            <th className="p-4 border border-gray-300">ID</th>
            <th className="p-4 border border-gray-300">Breed</th>
            <th className="p-4 border border-gray-300">Age</th>
            <th className="p-4 border border-gray-300">Weight</th>
            <th className="p-4 border border-gray-300">Date of Entry</th>
            <th className="p-4 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {cows.map((cow) => (
            <CowItem
              key={cow.id}
              cow={cow}
              onEdit={() => editCow(cow)}
              onDelete={() => deleteCow(cow.id)}
              onView={() => viewCow(cow)}
              isSelected={selectedRows.includes(cow.id)}
              onSelect={() => handleSelectRow(cow.id)}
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

export default CowList;
