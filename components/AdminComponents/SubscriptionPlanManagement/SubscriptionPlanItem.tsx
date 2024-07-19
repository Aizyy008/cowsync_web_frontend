import React from 'react';
import { SubscriptionPlan } from '../../../types/types';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';

interface SubscriptionPlanItemProps {
  SubscriptionPlan: SubscriptionPlan;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
  isSelected: boolean;
  onSelect: () => void;
}

const SubscriptionPlanItem: React.FC<SubscriptionPlanItemProps> = ({ SubscriptionPlan, onEdit, onDelete, onView, isSelected, onSelect }) => {
  return (
    <tr className="bg-white">
      <td className="p-2 border border-gray-300 text-center">
        <input type="checkbox" checked={isSelected} onChange={onSelect} className="form-checkbox h-4 w-4" />
      </td>
      <td className=" border border-gray-300 text-center">{SubscriptionPlan.id}</td>
      <td className="p-2 border border-gray-300 text-center">{SubscriptionPlan.planName}</td>
      <td className="p-2 border border-gray-300 text-center">{SubscriptionPlan.planPrice ? SubscriptionPlan.planPrice.toString() : ''}</td>
      <td className="p-2 border border-gray-300 text-center">{SubscriptionPlan.duration ? SubscriptionPlan.duration.toString() : ''}</td>
      <td className="p-2 border border-gray-300 text-center">{SubscriptionPlan.noOfFeatures ? SubscriptionPlan.noOfFeatures.toString() : ''}</td>
      <td className="p-2 border border-gray-300 text-center">{SubscriptionPlan.description}</td>
      <td className="p-2 border border-gray-300 text-center">{SubscriptionPlan.status ? 'Active' : 'Inactive'}</td>
      <td className="p-2 border border-gray-300 text-center">{SubscriptionPlan.dateOfCreation}</td>
      <td className="p-2 border border-gray-300 text-center">
        <button onClick={onView} className="text-blue-500 hover:text-blue-700 mr-2">
          <FaEye />
        </button>
        <button onClick={onEdit} className="text-green-500 hover:text-green-700 mr-2">
          <FaEdit />
        </button>
        <button onClick={onDelete} className="text-red-500 hover:text-red-700">
          <FaTrash />
        </button>
      </td>
    </tr>
  );
};

export default SubscriptionPlanItem;
