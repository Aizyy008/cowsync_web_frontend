'use client';

import React from 'react';
import { CowWithMilk } from '../../types/types';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import CustomButton from '../CustomButtons';
import ImportCsvButton from '../ImportCsvButton';
import ExportCsvButton from '../ExportCsvButton';
import noImage from '../../assets/no-image.png';
interface CowMilkListProps {
  cowWithMilk: CowWithMilk[];
  editCowWithMilk: (cowWithMilk: CowWithMilk) => void;
  deleteCowWithMilk: (cowID:number, milkID: number) => void;
  viewCowWithMilk: (cowID: number, milkID:number) => void;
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
  searchTerm: string;
  handleSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleImportCsv: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleExportCsv: () => void;
  handleAddCowWithMilk: () => void;
}

const CowMilkList: React.FC<CowMilkListProps> = ({
  cowWithMilk,
  editCowWithMilk,
  deleteCowWithMilk,
  viewCowWithMilk,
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
  searchTerm,
  handleSearchChange,
  handleImportCsv,
  handleExportCsv,
  handleAddCowWithMilk
}) => {
  return (
    <div className="overflow-x-auto">
      {/* Controls */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <ExportCsvButton handleExport={handleExportCsv} />
          <ImportCsvButton handleImport={handleImportCsv} />
          <CustomButton
            title="Add Cow Milk Entry"
            containerStyles="bg-blue-500 shadow-lg text-white hover:bg-blue-600 transition-colors duration-300 ease-in-out p-2 rounded"
            handleClick={handleAddCowWithMilk}
          />
        </div>
        <div className="flex items-center space-x-4 w-full">
          <input
            type="text"
            className="p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 w-full"
            placeholder="Search for anything..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
          <select
            value={rowsPerPage}
            onChange={handleChangeRowsPerPage}
            className="bg-white border border-gray-300 p-2 rounded"
          >
            <option value={5}>5 rows per page</option>
            <option value={10}>10 rows per page</option>
            <option value={15}>15 rows per page</option>
            <option value={20}>20 rows per page</option>
          </select>
          {selectedRows.length > 0 && (
            <CustomButton
              title="Delete Selected"
              containerStyles="bg-red-500 text-white p-2 rounded"
              handleClick={handleBulkDelete}
            />
          )}
        </div>
      </div>

      {/* Table */}
      <table className="min-w-full bg-white border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-4 border border-gray-300">Select</th>
            <th className="p-4 border border-gray-300">Image</th>
            <th className="p-4 border border-gray-300">ID</th>
            <th className="p-4 border border-gray-300">Breed</th>
            <th className="p-4 border border-gray-300">Milk Production</th>
            <th className="p-4 border border-gray-300">Date Of Collection</th>
            <th className="p-4 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {cowWithMilk.map((cow) => (
            <tr key={cow.milkID} className="bg-white">
              <td className="p-4 border border-gray-300 text-center">
                <input
                  type="checkbox"
                  checked={selectedRows.includes(cow.breed.toString())}
                  onChange={() => handleSelectRow(cow.breed.toString())}
                  className="form-checkbox h-4 w-4"
                />
              </td>
              <td className="p-4 border border-gray-300 text-center">
                <img src={(process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL || "") +cow.image as string || noImage.src} alt={cow.breed} className="w-16 h-16 object-cover rounded-full mx-auto" />
              </td>
              <td className="border border-gray-300 text-center">{cow.milkID}</td>
              <td className="p-4 border border-gray-300 text-center">{cow.breed}</td>
              <td className="p-4 border border-gray-300 text-center">{cow.milk_amount} {cow.milk_amount_unit}</td>
              <td className="p-4 border border-gray-300 text-center">{cow.date_of_collection}</td>
              <td className="p-4 border border-gray-300 text-center">
                <button onClick={() => viewCowWithMilk(cow.cowID, cow.milkID)} className="text-blue-500 hover:text-blue-700 mr-2">
                  <FaEye />
                </button>
                <button onClick={() => editCowWithMilk(cow)} className="text-green-500 hover:text-green-700 mr-2">
                  <FaEdit />
                </button>
                <button onClick={() => deleteCowWithMilk(cow.cowID, cow.milkID)} className="text-red-500 hover:text-red-700">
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

export default CowMilkList;
