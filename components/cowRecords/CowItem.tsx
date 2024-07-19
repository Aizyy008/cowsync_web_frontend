import React, { useCallback } from 'react';
import { Cow } from '../../types/types';
import CustomButton from '../CustomButtons';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';

interface CowItemProps {
  cow: Cow;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
  isSelected: boolean;
  onSelect: () => void;
}

const CowItem: React.FC<CowItemProps> = ({ cow, onEdit, onDelete,onView, isSelected, onSelect }) => {
  const handleEdit = useCallback(() => {
    onEdit();
  }, [onEdit]);

  const handleDelete = useCallback(() => {
    onDelete();
  }, [onDelete]);

  return (
    <tr className="bg-white">
      <td className="p-4 border border-gray-300 text-center">
        <input type="checkbox" checked={isSelected} onChange={onSelect} className="form-checkbox h-4 w-4" />
      </td>
      <td className="p-4 border border-gray-300 text-center">
        <img src={cow.image} alt={cow.breed} className="w-16 h-16 object-cover rounded-full mx-auto" />
      </td>
      <td className=" border border-gray-300 text-center">{cow.id}</td>
      <td className="p-4 border border-gray-300 text-center">{cow.breed}</td>
      <td className="p-4 border border-gray-300 text-center">{cow.age}</td>
      <td className="p-4 border border-gray-300 text-center">{cow.weight} kg</td>
      <td className="p-4 border border-gray-300 text-center">{cow.dateOfEntry}</td>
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
};

export default React.memo(CowItem);
