import React from 'react';
import { SubscriptionPlan } from '../../../types/types';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import CustomButton from '../../CustomButtons';
import ImportCsvButton from '../../ImportCsvButton';
import ExportCsvButton from '../../ExportCsvButton';

interface SubscriptionPlanListProps {
  SubscriptionPlan: SubscriptionPlan[];
  editSubscriptionPlan: (SubscriptionPlan: SubscriptionPlan) => void;
  deleteSubscriptionPlan: (id: string) => void;
  viewSubscriptionPlan: (subscriptionID: number) => void;
  selectedRows: string[];
  handleSelectRow: (id: string) => void;
  searchTerm: string;
  handleSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  rowsPerPage: number;
  handleChangeRowsPerPage: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  handleImportCsv: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleExportCsv: () => void;
  totalItems: number;
  indexOfFirstItem: number;
  indexOfLastItem: number;
  currentPage: number;
  totalPages: number;
  nextPage: () => void;
  prevPage: () => void;
  handleBulkDelete: () => void;
  openAddSubscriptionPlanModal: () => void; // Added prop for opening modal
}

const SubscriptionPlanList: React.FC<SubscriptionPlanListProps> = ({
  SubscriptionPlan,
  editSubscriptionPlan,
  deleteSubscriptionPlan,
  viewSubscriptionPlan,
  selectedRows,
  handleSelectRow,
  searchTerm,
  handleSearchChange,
  rowsPerPage,
  handleChangeRowsPerPage,
  handleImportCsv,
  handleExportCsv,
  totalItems,
  indexOfFirstItem,
  indexOfLastItem,
  currentPage,
  totalPages,
  nextPage,
  prevPage,
  handleBulkDelete,
  openAddSubscriptionPlanModal // Added prop for opening modal
}) => {
  return (
    <div className="overflow-x-auto">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <CustomButton
            title="Add New SubscriptionPlan"
            containerStyles="bg-blue-500 shadow-lg text-white hover:bg-blue-600 transition-colors duration-300 ease-in-out p-2 rounded"
            handleClick={openAddSubscriptionPlanModal}
          />
          <ExportCsvButton handleExport={handleExportCsv} />
          <ImportCsvButton handleImport={handleImportCsv} />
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
            <th className="p-2 border border-gray-300">Select</th>
            <th className="p-2 border border-gray-300">ID</th>
            <th className="p-2 border border-gray-300">Plan Name</th>
            <th className="p-2 border border-gray-300">Price</th>
            <th className="p-2 border border-gray-300">Duration</th>
            <th className="p-2 border border-gray-300">Features</th>
            <th className="p-2 border border-gray-300">Status</th>
            <th className="p-2 border border-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {SubscriptionPlan.map((plan) => (
            <tr key={plan.subscriptionID} className="bg-white">
              <td className="p-2 border border-gray-300 text-center">
                <input
                  type="checkbox"
                  checked={selectedRows.includes(plan.subscriptionID)}
                  onChange={() => handleSelectRow(plan.subscriptionID)}
                  className="form-checkbox h-4 w-4"
                />
              </td>
              <td className="border border-gray-300 text-center">{plan.subscriptionID}</td>
              <td className="p-2 border border-gray-300 text-center">{plan.subscription_plan_name == "BP" ? "Basic Plan" : plan.subscription_plan_name == "SP" ? "Standard Plan" :  plan.subscription_plan_name == "GP" ? "Gold Plan" : plan.subscription_plan_name == "PP" ? "Plantinum Plan" : "N/A"}</td>
              <td className="p-2 border border-gray-300 text-center">{plan.subscription_plan_price ? plan.subscription_plan_price : 0}</td>
              <td className="p-2 border border-gray-300 text-center">{plan.subscription_plan_duration == "M" ? 'Monthly' : plan.subscription_plan_duration == "Y" ? 'Yearly' : 'N/A'}</td>
              <td className="p-2 border border-gray-300 text-center">{plan.sensor_working ? plan.sensor_working : "N/A"}</td>
              <td className="p-2 border border-gray-300 text-center">{plan.subscription_plan_status == 'A' ? 'Active' : plan.subscription_plan_status == 'I' ? 'Inactive' : 'Expired'}</td>
              <td className="p-2 border border-gray-300 text-center">
                <button onClick={() => viewSubscriptionPlan(Number(plan.subscriptionID))} className="text-blue-500 hover:text-blue-700 mr-2">
                  <FaEye />
                </button>
                <button onClick={() => editSubscriptionPlan(plan)} className="text-green-500 hover:text-green-700 mr-2">
                  <FaEdit />
                </button>
                <button onClick={() => deleteSubscriptionPlan(plan.subscriptionID)} className="text-red-500 hover:text-red-700">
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

export default SubscriptionPlanList;
