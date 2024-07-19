import React from 'react';

import { CowHealth } from '../../types/types';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';

interface CowHealthItemProps {
  CowHealth: CowHealth;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
  isSelected: boolean;
  onSelect: () => void;
}

  const CowHealthItem: React.FC<CowHealthItemProps> = ({ CowHealth,onView,onDelete,onEdit, isSelected,onSelect, }) => {
  return (
    <tr className="bg-white">
      <td className="p-4 border border-gray-300 text-center">
        <input type="checkbox" checked={isSelected} onChange={onSelect} className="form-checkbox h-4 w-4" />
      </td>
      <td className="p-4 border border-gray-300 text-center">
        <img src={CowHealth.image} alt={CowHealth.breed} className="w-16 h-16 object-cover rounded-full mx-auto" />
      </td>
      <td className=" border border-gray-300 text-center">{CowHealth.id}</td>
      <td className="p-4 border border-gray-300 text-center">{CowHealth.breed}</td>
      <td className="p-4 border border-gray-300 text-center">{CowHealth.milkProductionStatus} </td>
      <td className="p-4 border border-gray-300 text-center">{CowHealth.dateOfEntry}</td>
      <td className="p-4 border border-gray-300 text-center">{CowHealth.healthRate}</td>
      <td className="p-4 border border-gray-300 text-center">{CowHealth.healthstatus}</td>
      <td className="p-4 border border-gray-300 text-center">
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
}

export default CowHealthItem;
