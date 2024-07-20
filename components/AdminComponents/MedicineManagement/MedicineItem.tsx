import React from 'react';
import { Medicine } from '../../../types/types';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import noImage from "../../../assets/no-image.png";

interface MedicineItemProps {
  Medicine: Medicine;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
  isSelected: boolean;
  onSelect: () => void;
}

const MedicineItem: React.FC<MedicineItemProps> = ({ Medicine, onEdit, onDelete, onView, isSelected, onSelect }) => {
  return (
    <tr className="bg-white">
      <td className="p-2 border border-gray-300 text-center">
        <input type="checkbox" checked={isSelected} onChange={onSelect} className="form-checkbox h-4 w-4" />
      </td>
      <td className="p-2 border border-gray-300 text-center">
        <img src={(process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL || "") + Medicine.medicine_image as string | null || noImage.src} alt={Medicine.medicine_name} className="w-16 h-16 object-cover rounded-full mx-auto" />
      </td>
      <td className=" border border-gray-300 text-center">{Medicine.medicine_id}</td>
      <td className="p-2 border border-gray-300 text-center">{Medicine.medicine_name}</td>
      <td className="p-2 border border-gray-300 text-center">{Medicine.medicine_composition}</td>
      <td className="p-2 border border-gray-300 text-center">{Medicine.in_taking_instructions ? Medicine.in_taking_instructions.toString() : ''}</td>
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

export default MedicineItem;
