import React from 'react';
import ShopItem from '../../AdminComponents/ShopManagement/ShopItem';
import { Shop } from '../../../types/types';
import CustomButton from '../../CustomButtons';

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
            <th className="p-2 border border-gray-300">Shop Name</th>
            <th className="p-2 border border-gray-300">Owner Name</th>
            <th className="p-2 border border-gray-300">Sales (Rs)</th>
            <th className="p-2 border border-gray-300">Shop Products</th>
            <th className="p-2 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {Shop.map((Shop) => (
            <ShopItem
              key={Shop.id}
              Shop={Shop}
              onDelete={() => deleteShop(Shop.id)}
              onView={() => viewShop(Shop)}
              isSelected={selectedRows.includes(Shop.id)}
              onSelect={() => handleSelectRow(Shop.id)}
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

export default ShopList;
