'use client';

import React from 'react';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import noImage from "../../../assets/no-image.png";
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
  handleBulkDelete,
}) => {
  return (
    <div className="overflow-x-auto">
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
          {Medicine.map((medicine) => (
            <tr key={medicine.medicine_id} className="bg-white">
              <td className="p-2 border border-gray-300 text-center">
                <input
                  type="checkbox"
                  checked={selectedRows.includes(medicine.medicine_name)}
                  onChange={() => handleSelectRow(medicine.medicine_name)}
                  className="form-checkbox h-4 w-4"
                />
              </td>
              <td className="p-2 border border-gray-300 text-center">
                <img
                  src={(process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL || "") + medicine.medicine_image || noImage.src}
                  alt={medicine.medicine_name}
                  className="w-16 h-16 object-cover rounded-full mx-auto"
                />
              </td>
              <td className=" border border-gray-300 text-center">{medicine.medicine_id}</td>
              <td className="p-2 border border-gray-300 text-center">{medicine.medicine_name}</td>
              <td className="p-2 border border-gray-300 text-center">{medicine.medicine_composition}</td>
              <td className="p-2 border border-gray-300 text-center">{medicine.in_taking_instructions || ''}</td>
              <td className="p-2 border border-gray-300 text-center">
                <button onClick={() => viewMedicine(Number(medicine.medicine_id))} className="text-blue-500 hover:text-blue-700 mr-2">
                  <FaEye />
                </button>
                <button onClick={() => editMedicine(medicine.medicine_id)} className="text-green-500 hover:text-green-700 mr-2">
                  <FaEdit />
                </button>
                <button onClick={() => deleteMedicine(Number(medicine.medicine_id))} className="text-red-500 hover:text-red-700">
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

export default MedicineList;
