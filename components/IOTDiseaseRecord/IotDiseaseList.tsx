import React from 'react';
import DieaseItem from './IotDiseaseItem';
import { CowHealth } from '../../types/types';
import CustomButton from '../CustomButtons';

interface DiseaseListProps {
  CowHealth: CowHealth[];
  editCowHealth: (CowHealth: CowHealth) => void;
  deleteCowHealth: (id: string) => void;
  viewCowHealth: (CowHealth: CowHealth) => void;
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

const DiseaseList: React.FC<DiseaseListProps> = ({
  CowHealth,
  editCowHealth,
  deleteCowHealth,
  viewCowHealth,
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
            <th className="p-4 border border-gray-300">Breed</th>
            <th className="p-4 border border-gray-300">Weight</th>
            <th className="p-4 border border-gray-300">Date Of Entry</th>
            <th className="p-4 border border-gray-300">Health Status</th>
            <th className="p-4 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {CowHealth.map((cow) => (
            <DieaseItem
              key={cow.id}
              CowHealth={cow}
              onEdit={() => editCowHealth(cow)}
              onDelete={() => deleteCowHealth(cow.id)}
              onView={() => viewCowHealth(cow)}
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

export default DiseaseList;
