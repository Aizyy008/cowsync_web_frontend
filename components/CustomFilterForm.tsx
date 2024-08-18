import React, { useState, useRef, MouseEvent as ReactMouseEvent } from 'react';

interface CustomFilterFormProps {
  columns: string[];
  onApplyFilter: (filter: { selectedColumn: string; operator: string; value: string }) => void;
  onClear: () => void; // Include onClear prop to clear the filters
  onClose: () => void; // Include onClose prop to close the filter form
}

const CustomFilterForm: React.FC<CustomFilterFormProps> = ({ columns, onApplyFilter, onClear, onClose }) => {
  const [selectedColumn, setSelectedColumn] = useState<string>('');
  const [operator, setOperator] = useState<string>('');
  const [value, setValue] = useState<string>('');

  const [dragging, setDragging] = useState<boolean>(false);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [position, setPosition] = useState<{ left: number; top: number }>({ left: 0, top: 0 });

  const formRef = useRef<HTMLDivElement>(null);

  const operatorOptions = [
    { label: '==', value: 'equals' },
    { label: '!=', value: 'notEqual' },
    { label: '<', value: 'lessThan' },
    { label: '>', value: 'greaterThan' },
    { label: '<=', value: 'lessThanOrEqual' },
    { label: '>=', value: 'greaterThanOrEqual' },
    { label: 'contains', value: 'contains' },
    { label: 'not contains', value: 'notContains' }
  ];

  const handleMouseDown = (e: ReactMouseEvent) => {
    setDragging(true);
    setOffset({ x: e.clientX - (formRef.current?.offsetLeft || 0), y: e.clientY - (formRef.current?.offsetTop || 0) });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (dragging) {
      setPosition({
        left: e.clientX - offset.x,
        top: e.clientY - offset.y
      });
    }
  };

  const handleMouseUp = () => {
    setDragging(false);
  };

  React.useEffect(() => {
    const mouseMoveHandler = (e: MouseEvent) => handleMouseMove(e);
    const mouseUpHandler = () => handleMouseUp();

    document.addEventListener('mousemove', mouseMoveHandler);
    document.addEventListener('mouseup', mouseUpHandler);
    return () => {
      document.removeEventListener('mousemove', mouseMoveHandler);
      document.removeEventListener('mouseup', mouseUpHandler);
    };
  }, [dragging]);

  const handleApply = () => {
    if (selectedColumn && operator && value !== '') {
      const selectedOperator = operatorOptions.find(op => op.label === operator)?.value;
      if (selectedOperator) {
        onApplyFilter({
          selectedColumn,
          operator: selectedOperator,
          value
        });
      }
    }
  };

  const handleClear = () => {
    setSelectedColumn('');
    setOperator('');
    setValue('');
    onClear(); // Call the clear function passed from DynamicGrid
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLSelectElement | HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent default form submission
      handleApply();
    }
  };

  return (
    <div
      ref={formRef}
      className="p-6 bg-white shadow-lg relative"
      style={{ 
        left: `${position.left}px`, 
        top: `${position.top}px`, 
        position: 'absolute',
        width: '600px', // Fixed width
        height: 'auto', // Height adjusts based on content
        minHeight: '200px', // Minimum height
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Close Icon */}
      <span
        className="absolute top-2 right-2 cursor-pointer text-gray-600 text-xl"
        onClick={onClose} // Call the close function passed from DynamicGrid
      >
        &times;
      </span>

      <h3 className="text-xl font-semibold mb-4">Apply Custom Filter</h3>
      <div className="flex gap-4 mb-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Select Column</label>
          <select
            className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150 ease-in-out"
            onChange={(e) => setSelectedColumn(e.target.value)}
            onKeyPress={handleKeyPress}
            value={selectedColumn}
          >
            <option value="">Select Column</option>
            {columns.map((col) => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Operator</label>
          <select
            className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150 ease-in-out"
            onChange={(e) => setOperator(e.target.value)}
            onKeyPress={handleKeyPress}
            value={operator}
          >
            <option value="">Select Operator</option>
            {operatorOptions.map((op) => (
              <option key={op.label} value={op.label}>{op.label}</option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Value</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150 ease-in-out"
            onChange={(e) => setValue(e.target.value)}
            onKeyPress={handleKeyPress}
            value={value}
          />
        </div>
      </div>
      <div className="flex justify-between mt-4">
        <button
          onClick={handleClear}
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 p-1 rounded-lg text-sm transition duration-150 ease-in-out"
        >
          Clear
        </button>
        <button
          onClick={handleApply}
          className="bg-blue-600 hover:bg-blue-700 text-white p-1 rounded-lg text-sm transition duration-150 ease-in-out"
        >
          Apply Filter
        </button>
      </div>
    </div>
  );
};

export default CustomFilterForm;
