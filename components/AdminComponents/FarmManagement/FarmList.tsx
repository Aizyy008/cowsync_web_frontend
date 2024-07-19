import React from 'react';
import FarmItem from '../../AdminComponents/FarmManagement/FarmItem';
import { Farm } from '../../../types/types';
import CustomButton from '../../CustomButtons';

interface FarmListProps {
  Farm: Farm[];
  deleteFarm: (id: string) => void;
  viewFarm: (Farm: Farm) => void;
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

const FarmList: React.FC<FarmListProps> = ({
  Farm,
  deleteFarm,
  viewFarm,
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
            <th className="p-2 border border-gray-300">Select</th>
            <th className="p-2 border border-gray-300">Image</th>
            <th className="p-2 border border-gray-300">ID</th>
            <th className="p-2 border border-gray-300">Farm Name</th>
            <th className="p-2 border border-gray-300">Owner Name</th>
            <th className="p-2 border border-gray-300">Total Cows</th>
            <th className="p-2 border border-gray-300">Milk Production</th>
            <th className="p-2 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {Farm.map((Farm) => (
            <FarmItem
              key={Farm.id}
              Farm={Farm}
              onDelete={() => deleteFarm(Farm.id)}
              onView={() => viewFarm(Farm)}
              isSelected={selectedRows.includes(Farm.id)}
              onSelect={() => handleSelectRow(Farm.id)}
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

export default FarmList;
