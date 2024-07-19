import React from 'react';
import CustomButton from './CustomButtons';

interface ImportCsvButtonProps {
  handleImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const ImportCsvButton: React.FC<ImportCsvButtonProps> = ({ handleImport }) => {
  return (
    <div>
      <label htmlFor="import-csv" className="bg-blue-500 shadow-lg text-white hover:bg-blue-600 transition-colors duration-300 ease-in-out p-2 rounded cursor-pointer">
        Import from CSV
      </label>
      <input
        type="file"
        id="import-csv"
        accept=".csv"
        onChange={handleImport}
        className="hidden"
      />
    </div>
  );
};

export default ImportCsvButton;
