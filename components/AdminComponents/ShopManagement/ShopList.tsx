import React from 'react';
import { Shop } from '../../../types/types';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import CustomButton from '../../CustomButtons';
import ImportCsvButton from '../../ImportCsvButton';
import ExportCsvButton from '../../ExportCsvButton';

interface ShopListProps {
  Shop: Shop[];
  deleteShop: (id: string) => void;
  viewShop: (Shop: Shop) => void;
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
  handleSearch: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleImportCsv: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleExportCsv: () => void;
}

const ShopList: React.FC<ShopListProps> = ({
  Shop,
  deleteShop,
  viewShop,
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
  handleSearch,
  handleImportCsv,
  handleExportCsv
}) => {
  return (
    <div className="overflow-x-auto">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-4 w-full">
          <input
            type="text"
            className="p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 w-full"
            placeholder="Search for anything..."
            value={searchTerm}
            onChange={handleSearch}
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
          <ExportCsvButton handleExport={handleExportCsv} />
          <ImportCsvButton handleImport={handleImportCsv} />
        </div>
      </div>

      <table className="min-w-full bg-white border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 border border-gray-300">Select</th>
            <th className="p-2 border border-gray-300">Image</th>
            <th className="p-2 border border-gray-300">ID</th>
            <th className="p-2 border border-gray-300">Shop Name</th>
            <th className="p-2 border border-gray-300">Owner Name</th>
            <th className="p-2 border border-gray-300">Sales (Rs)</th>
            <th className="p-2 border border-gray-300">Shop Products</th>
            <th className="p-2 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {Shop.map((shop) => (
            <tr key={shop.id} className="bg-white">
              <td className="p-2 border border-gray-300 text-center">
                <input
                  type="checkbox"
                  checked={selectedRows.includes(shop.id)}
                  onChange={() => handleSelectRow(shop.id)}
                  className="form-checkbox h-4 w-4"
                />
              </td>
              <td className="p-2 border border-gray-300 text-center">
                <img src={shop.image} alt={shop.shopName} className="w-16 h-16 object-cover rounded-full mx-auto" />
              </td>
              <td className="border border-gray-300 text-center">{shop.id}</td>
              <td className="p-2 border border-gray-300 text-center">{shop.shopName}</td>
              <td className="p-2 border border-gray-300 text-center">{shop.ownerName}</td>
              <td className="p-2 border border-gray-300 text-center">{shop.sales ? shop.sales.toString() : ''}</td>
              <td className="p-2 border border-gray-300 text-center">{shop.products}</td>
              <td className="p-2 border border-gray-300 text-center">
                <button onClick={() => viewShop(shop)} className="text-blue-500 hover:text-blue-700 mr-2">
                  <FaEye />
                </button>
                <button onClick={() => deleteShop(shop.id)} className="text-red-500 hover:text-red-700">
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

export default ShopList;
