import React from 'react';
import SubscriptionPlanItem from '../../AdminComponents/SubscriptionPlanManagement/SubscriptionPlanItem';
import { SubscriptionPlan } from '../../../types/types';
import CustomButton from '../../CustomButtons';

interface SubscriptionPlanListProps {
  SubscriptionPlan: SubscriptionPlan[];
  editSubscriptionPlan: (SubscriptionPlan: SubscriptionPlan) => void;
  deleteSubscriptionPlan: (id: string) => void;
  viewSubscriptionPlan: (SubscriptionPlan: SubscriptionPlan) => void;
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

const SubscriptionPlanList: React.FC<SubscriptionPlanListProps> = ({
  SubscriptionPlan,
  editSubscriptionPlan,
  deleteSubscriptionPlan,
  viewSubscriptionPlan,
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
            <th className="p-2 border border-gray-300">ID</th>
            <th className="p-2 border border-gray-300">Plan Name</th>
            <th className="p-2 border border-gray-300">Price</th>
            <th className="p-2 border border-gray-300">Duration</th>
            <th className="p-2 border border-gray-300">Status</th>
            <th className="p-2 border border-gray-300">Total Features</th>
            <th className="p-2 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {SubscriptionPlan.map((SubscriptionPlan) => (
            <SubscriptionPlanItem
              key={SubscriptionPlan.id}
              SubscriptionPlan={SubscriptionPlan}
              onEdit={() => editSubscriptionPlan(SubscriptionPlan)}
              onDelete={() => deleteSubscriptionPlan(SubscriptionPlan.id)}
              onView={() => viewSubscriptionPlan(SubscriptionPlan)}
              isSelected={selectedRows.includes(SubscriptionPlan.id)}
              onSelect={() => handleSelectRow(SubscriptionPlan.id)}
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

export default SubscriptionPlanList;
