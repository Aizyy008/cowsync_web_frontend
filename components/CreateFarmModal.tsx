// CreateFarmModal.tsx
import React from 'react';
import ReactDOM from 'react-dom';
import { FaPlus } from 'react-icons/fa6';

interface CreateFarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateFarm: (farm: { name: string; location: string }) => void;
}

const CreateFarmModal: React.FC<CreateFarmModalProps> = ({ isOpen, onClose, onCreateFarm }) => {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <>
      <div
        className="fixed inset-0 bg-gray-800 bg-opacity-75 z-40"
        onClick={onClose}
      />
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6 relative">
          <button
            className="absolute top-2 right-2 text-gray-600 text-2xl"
            onClick={onClose}
          >
            &times;
          </button>
          <h2 className="text-2xl font-bold mb-4">Create New Farm</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const name = (e.currentTarget.elements.namedItem('name') as HTMLInputElement).value;
              const location = (e.currentTarget.elements.namedItem('location') as HTMLInputElement).value;
              onCreateFarm({ name, location });
            }}
          >
            <div className="mb-4">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Farm Name</label>
              <input
                id="name"
                name="name"
                type="text"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location</label>
              <input
                id="location"
                name="location"
                type="text"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Create Farm
              <FaPlus className="ml-2" />
            </button>
          </form>
        </div>
      </div>
    </>,
    document.body
  );
};

export default CreateFarmModal;
