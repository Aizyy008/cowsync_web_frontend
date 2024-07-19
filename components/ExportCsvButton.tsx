import React from 'react';
import CustomButton from './CustomButtons';

interface ExportCsvButtonProps {
  handleExport: () => void;
}

const ExportCsvButton: React.FC<ExportCsvButtonProps> = ({ handleExport }) => {
  return (
    <CustomButton
      title="Export to CSV"
      containerStyles="bg-stone-50 shadow-lg text-blue-500 hover:bg-blue-50 hover:text-blue-500 transition-colors duration-300 ease-in-out"
      handleClick={handleExport}
    />
  );
};

export default ExportCsvButton;
