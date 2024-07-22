import React from 'react';
import { VetDoctor } from '../../../types/types';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import CustomButton from '../../CustomButtons';
import ExportCsvButton from '../../ExportCsvButton';
import ImportCsvButton from '../../ImportCsvButton';

interface VetDoctorListProps {
  VetDoctor: VetDoctor[];
  editVetDoctor: (VetDoctor: VetDoctor) => void;
  deleteVetDoctor: (id: string) => void;
  viewVetDoctor: (VetDoctor: VetDoctor) => void;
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
  handleExportCsv: () => void;
  handleImportCsv: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleAddVetDoctor: () => void;
  searchTerm: string;
  handleSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const VetDoctorList: React.FC<VetDoctorListProps> = ({
  VetDoctor,
  editVetDoctor,
  deleteVetDoctor,
  viewVetDoctor,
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
  handleExportCsv,
  handleImportCsv,
  handleAddVetDoctor,
  searchTerm,
  handleSearchChange
}) => {
  return (
    <div className="overflow-x-auto">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <ExportCsvButton handleExport={handleExportCsv} />
          <ImportCsvButton handleImport={handleImportCsv} />
          <CustomButton
            title="Add New VetDoctor"
            containerStyles="bg-blue-500 shadow-lg text-white hover:bg-blue-600 transition-colors duration-300 ease-in-out p-2 rounded"
            handleClick={handleAddVetDoctor}
          />
        </div>
        <div className="flex items-center space-x-4">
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

      <table className="min-w-full bg-white border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-4 border border-gray-300">Select</th>
            <th className="p-4 border border-gray-300">Image</th>
            <th className="p-4 border border-gray-300">ID</th>
            <th className="p-4 border border-gray-300">Doctor Name</th>
            <th className="p-4 border border-gray-300">Specialty</th>
            <th className="p-4 border border-gray-300">Email</th>
            <th className="p-4 border border-gray-300">Phone No</th>
            <th className="p-4 border border-gray-300">Status</th>
            <th className="p-4 border border-gray-300">Date Of Registration</th>
            <th className="p-4 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {VetDoctor.map((vetDoctor) => (
            <tr key={vetDoctor.id} className="bg-white">
              <td className="p-4 border border-gray-300 text-center">
                <input
                  type="checkbox"
                  checked={selectedRows.includes(vetDoctor.id)}
                  onChange={() => handleSelectRow(vetDoctor.id)}
                  className="form-checkbox h-4 w-4"
                />
              </td>
              <td className="p-4 border border-gray-300 text-center">
                <img src={vetDoctor.image} alt={vetDoctor.gender} className="w-16 h-16 object-cover rounded-full mx-auto" />
              </td>
              <td className="border border-gray-300 text-center">{vetDoctor.id}</td>
              <td className="p-4 border border-gray-300 text-center">{vetDoctor.fullName}</td>
              <td className="p-4 border border-gray-300 text-center">{vetDoctor.specialty}</td>
              <td className="p-4 border border-gray-300 text-center">{vetDoctor.email}</td>
              <td className="p-4 border border-gray-300 text-center">{vetDoctor.phoneNo ? vetDoctor.phoneNo.toString() : ''}</td>
              <td className="p-4 border border-gray-300 text-center">{vetDoctor.status ? 'Active' : 'Inactive'}</td>
              <td className="p-4 border border-gray-300 text-center">{vetDoctor.dateOfRegistration}</td>
              <td className="p-4 border border-gray-300 text-center">
                <button onClick={() => viewVetDoctor(vetDoctor)} className="text-blue-500 hover:text-blue-700 mr-2">
                  <FaEye />
                </button>
                <button onClick={() => editVetDoctor(vetDoctor)} className="text-green-500 hover:text-green-700 mr-2">
                  <FaEdit />
                </button>
                <button onClick={() => deleteVetDoctor(vetDoctor.id)} className="text-red-500 hover:text-red-700">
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

export default VetDoctorList;
