"use client"

import React from 'react';
import { CowHealth } from '../../types/types';
import { FaEye } from 'react-icons/fa';
import CustomButton from '../CustomButtons';
import ExportCsvButton from '../ExportCsvButton';
import ImportCsvButton from '../ImportCsvButton';

interface CowHealthListProps {
  CowHealth: CowHealth[];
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
  handleImportCsv: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleExportCsv: () => void;
  searchTerm: string;
  handleSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const CowHealthList: React.FC<CowHealthListProps> = ({
  CowHealth,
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
  handleImportCsv,
  handleExportCsv,
  searchTerm,
  handleSearchChange
}) => {
  return (
    <div className="overflow-x-auto">
      {/* Search and Actions */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <ExportCsvButton handleExport={handleExportCsv} />
          <ImportCsvButton handleImport={handleImportCsv} />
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
        </div>
      </div>

      <table className="min-w-full bg-white border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-4 border border-gray-300">Select</th>
            <th className="p-4 border border-gray-300">Image</th>
            <th className="p-4 border border-gray-300">ID</th>
            <th className="p-4 border border-gray-300">Breed</th>
            <th className="p-4 border border-gray-300">Milk Status</th>
            <th className="p-4 border border-gray-300">Date Of Entry</th>
            <th className="p-4 border border-gray-300">Health Rate</th>
            <th className="p-4 border border-gray-300">Health Status</th>
            <th className="p-4 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {CowHealth.map((cow) => (
            <tr key={cow.cowID} className="bg-white">
              <td className="p-4 border border-gray-300 text-center">
                <input
                  type="checkbox"
                  checked={selectedRows.includes(cow.cowID.toString())}
                  onChange={() => handleSelectRow(cow.cowID.toString())}
                  className="form-checkbox h-4 w-4"
                />
              </td>
              <td className="p-4 border border-gray-300 text-center">
                {/* <img src={cow.image} alt={cow.breed} className="w-16 h-16 object-cover rounded-full mx-auto" /> */}
              </td>
              <td className="border border-gray-300 text-center">{cow.cowID}</td>
              <td className="p-4 border border-gray-300 text-center">{cow.breed}</td>
              <td className="p-4 border border-gray-300 text-center">{cow.milkProductionStatus}</td>
              <td className="p-4 border border-gray-300 text-center">{cow.date_of_entry}</td>
              <td className="p-4 border border-gray-300 text-center">{cow.healthRate}</td>
              <td className="p-4 border border-gray-300 text-center">{cow.healthstatus}</td>
              <td className="p-4 border border-gray-300 text-center">
                <button onClick={() => viewCowHealth(cow)} className="text-blue-500 hover:text-blue-700 mr-2">
                  <FaEye />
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

export default CowHealthList;
