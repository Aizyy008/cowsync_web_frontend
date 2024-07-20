import React from 'react';
import FarmItem from '../../AdminComponents/FarmManagement/FarmItem';
import { Farm } from '../../../types/types';
import CustomButton from '../../CustomButtons';

interface FarmListProps {
  Farm: Farm[];
  deleteFarm: (farmID: number) => void;
  viewFarm: (farmID: number) => void;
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
            <th className="p-2 border border-gray-300">Farmer Name</th>
            <th className="p-2 border border-gray-300">Total Cows</th>
            <th className="p-2 border border-gray-300">Milk Production (Litres)</th>
            <th className="p-2 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {Farm.map((Farm) => (
            <FarmItem
              key={Farm.farmID}
              Farm={Farm}onDelete={() => deleteFarm(Farm.farmID)}

              onView={() => viewFarm(Farm.farmID)}
              isSelected={selectedRows.includes(Farm.farmID.toString())}
              onSelect={() => handleSelectRow(Farm.farmID.toString())}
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
