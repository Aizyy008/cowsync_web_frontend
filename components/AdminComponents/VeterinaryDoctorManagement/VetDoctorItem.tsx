import React from 'react';
import { VetDoctor } from '../../../types/types';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';

interface VetDoctorItemProps {
  VetDoctor: VetDoctor;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
  isSelected: boolean;
  onSelect: () => void;
}

const VetDoctorItem: React.FC<VetDoctorItemProps> = ({ VetDoctor, onEdit, onDelete, onView, isSelected, onSelect }) => {
  return (
    <tr className="bg-white">
      <td className="p-4 border border-gray-300 text-center">
        <input type="checkbox" checked={isSelected} onChange={onSelect} className="form-checkbox h-4 w-4" />
      </td>
      <td className="p-4 border border-gray-300 text-center">
        <img src={VetDoctor.image} alt={VetDoctor.gender} className="w-16 h-16 object-cover rounded-full mx-auto" />
      </td>
      <td className=" border border-gray-300 text-center">{VetDoctor.id}</td>
      <td className="p-4 border border-gray-300 text-center">{VetDoctor.fullName}</td>
      <td className="p-4 border border-gray-300 text-center">{VetDoctor.specialty}</td>
      <td className="p-4 border border-gray-300 text-center">{VetDoctor.email}</td>
      <td className="p-4 border border-gray-300 text-center">{VetDoctor.phoneNo ? VetDoctor.phoneNo.toString() : ''}</td>
      <td className="p-4 border border-gray-300 text-center">{VetDoctor.experience ? VetDoctor.experience.toString() : ''}</td>
      <td className="p-4 border border-gray-300 text-center">{VetDoctor.status ? 'Active' : 'Inactive'}</td>
      <td className="p-4 border border-gray-300 text-center">{VetDoctor.dateOfRegistration}</td>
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

export default VetDoctorItem;
