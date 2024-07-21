import React from 'react';
import MedicineItem from '../../AdminComponents/MedicineManagement/MedicineItem';
import { Medicine } from '../../../types/types';
import CustomButton from '../../CustomButtons';

interface MedicineListProps {
  Medicine: Medicine[];
  editMedicine: (medicineID: string) => void;
  deleteMedicine: (medicineID: number) => void;
  viewMedicine: (medicine_id:number) => void;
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

const MedicineList: React.FC<MedicineListProps> = ({
  Medicine,
  editMedicine,
  deleteMedicine,
  viewMedicine,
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
            <th className="p-2 border border-gray-300">Medicine Name</th>
            <th className="p-2 border border-gray-300">Category</th>
            <th className="p-2 border border-gray-300">Dosage</th>
            <th className="p-2 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {Medicine.map((Medicine) => (
            <MedicineItem
              key={Medicine.medicine_name}
              Medicine={Medicine}
              onEdit={() => editMedicine(Medicine.medicine_id)}
              onDelete={() => deleteMedicine(Number(Medicine.medicine_id))}
              onView={() => viewMedicine(Number(Medicine.medicine_id))}
              isSelected={selectedRows.includes(Medicine.medicine_name)}
              onSelect={() => handleSelectRow(Medicine.medicine_name)}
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

export default MedicineList;
