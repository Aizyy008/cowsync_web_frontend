import React, { useRef, useState, useEffect } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { ColDef, GridApi, GridReadyEvent } from "ag-grid-community";
import { FiDownload } from "react-icons/fi";
import { MdOutlineEmojiNature } from "react-icons/md";
import { FaUserPlus, FaUserFriends } from "react-icons/fa";
import Papa from "papaparse";
import CustomFilterForm from "../components/CustomFilterForm"; // Import the CustomFilterForm component
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


interface DynamicGridProps {
  columnDefs: ColDef[];
  rowData: any[];
  fetchRows: () => void;
  deleteRow: (id: number) => void;
  viewRow: (id: number) => void;
  addButton?: React.ReactNode;
  heading: string;
}

const DynamicGrid: React.FC<DynamicGridProps> = ({
  columnDefs,
  rowData,
  fetchRows,
  deleteRow,
  viewRow,
  addButton,
  heading
}) => {
  const gridApiRef = useRef<GridApi | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [quickFilterValue, setQuickFilterValue] = useState("");
  const [filterFormOpen, setFilterFormOpen] = useState(false);
  const [filters, setFilters] = useState<any[]>([]);

  const columnFields: string[] = columnDefs
    .map(col => col.field)
    .filter((field): field is string => field !== undefined);

  const onGridReady = (params: GridReadyEvent) => {
    gridApiRef.current = params.api;
    fetchRows();
  };

  const applyQuickFilter = (filterText: string) => {
    if (gridApiRef.current) {
      gridApiRef.current.setGridOption('quickFilterText',filterText);
    }
  };

  const onExportClick = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const handleExportToCSV = () => {
    if (gridApiRef.current) {
      gridApiRef.current.exportDataAsCsv({ fileName: "data.csv" });
    }
    setDropdownOpen(false);
  };
  const handleExportToPDF = () => {
    if (gridApiRef.current) {
      // Get all data as CSV format
      const csvData = gridApiRef.current.getDataAsCsv({ onlySelected: false });
      
      // Parse CSV data with headers
      const parsedData = Papa.parse(csvData!, { header: true });
  
      // Filter out unwanted columns and ensure data is clean
      const filteredData = parsedData.data!.map((row: any) => {
        // Remove unwanted fields
        const { Select, Image, Actions, ...rest } = row;
        // Ensure no undefined values
        return Object.fromEntries(
          Object.entries(rest).map(([key, value]) => [key, value || ''])
        );
      });
  
      // Get column headers excluding unwanted columns
      const columnHeaders = columnDefs
        .filter(col => !['Select', 'Image', 'Actions'].includes(col.headerName!))
        .map(col => col.headerName ?? ''); // Ensure column header is not undefined
  
      const doc = new jsPDF();
  
      // Generate PDF table
      autoTable(doc, {
        head: [columnHeaders], // Fixed error here
        body: filteredData.map(row => columnHeaders.map(header => row[header] || ''))
      });
  
      doc.save("data.pdf");
    }
    setDropdownOpen(false);
  };

  const onExportSelectedClick = () => {
    if (gridApiRef.current) {
      const selectedNodes = gridApiRef.current.getSelectedNodes();
      const selectedData = selectedNodes.map((node) => node.data);
      const csv = Papa.unparse(selectedData);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.setAttribute("download", "selected_data.csv");
      link.click();
    }
    setDropdownOpen(false);
  };

  const onDeleteSelectedClick = () => {
    if (window.confirm("Are you sure you want to delete selected items?")) {
      selectedRows.forEach((row) => deleteRow(row.farmID));
      setSelectedRows([]);
    }
    setDropdownOpen(false);
  };

  const handleClearFilters = () => {
    if (gridApiRef.current) {
      gridApiRef.current.setFilterModel(null); // Clear all filters
      gridApiRef.current.onFilterChanged(); // Trigger the filter process
    }
    setFilters([]); // Clear the local state of filters
  };

  const handleQuickFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setQuickFilterValue(value);
    applyQuickFilter(value);
  };

  const toggleFilterForm = () => {
    setFilterFormOpen(!filterFormOpen);
  };

  const handleApplyFilter = (filter: any) => {
    const updatedFilters = [...filters, filter];
    setFilters(updatedFilters);
    applyCustomFilter(updatedFilters); // Pass updated filters to applyCustomFilter
  };

  const applyCustomFilter = (filterArray: any[]) => {
    if (gridApiRef.current) {
      const filterModel: any = {};

      filterArray.forEach((filter) => {
        filterModel[filter.selectedColumn] = {
          type: filter.operator,
          filter: filter.value
        };
      });

      gridApiRef.current.setFilterModel(filterModel);
      gridApiRef.current.onFilterChanged(); // Trigger the filter process
    }
  };

  const dropdownOptions = [
    { value: 'exportToCSV', label: 'Export to CSV', onClick: handleExportToCSV },
    { value: 'exportToPDF', label: 'Export to PDF', onClick: handleExportToPDF },
    ...(selectedRows.length > 0 ? [
      { value: 'exportSelected', label: 'Export Selected to CSV', onClick: onExportSelectedClick },
      { value: 'deleteSelected', label: 'Delete Selected', onClick: onDeleteSelectedClick },
    ] : [])
  ];

  const pagination = true;
  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const customizedColumnDefs = columnDefs.map((colDef) => {
    if (colDef.headerName === "Select") {
      return {
        ...colDef,
        headerName: "",
        sortable: false,
        filter: false,
        floatingFilter: false,
        width: 30,
        minWidth: 30,
        maxWidth: 50,
      };
    }
    if (colDef.headerName === "Actions" || colDef.headerName === "Image") {
      return {
        ...colDef,
        sortable: false,
        filter: false,
        floatingFilter: false,
        width: colDef.width || 100,
      };
    }
    return colDef;
  });

  const handleClickOutside = (event: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
      setDropdownOpen(false);
    }
  };

  useEffect(() => {
    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  return (
    <div className="overflow-x-auto">
      <style jsx>{`
        .ag-theme-alpine {
          '--ag-background-color': 'rgba(0, 0, 0, 0.5)',
          '--ag-header-background-color': 'rgba(0, 0, 0, 0.03)',
          '--ag-odd-row-background-color': 'rgba(0, 0, 0, 0.03)',
        }
      `}</style>
      <div
        className="flex items-center justify-between p-4 relative"
        style={{ background: 'linear-gradient(to bottom, #0165b8, #0165b8)' }}
      >
        <div className="flex items-center space-x-2 liquid-button">
          <h2 className="bg-transparent text-white p-1 rounded text-md flex items-center liquid-button">
            <FaUserFriends className="mr-1" /> {heading}
          </h2>
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="text"
            placeholder="Search..."
            value={quickFilterValue}
            onChange={handleQuickFilterChange}
            className="p-1 border border-gray-300 rounded text-sm"
          />
          {addButton}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={onExportClick}
              className="bg-sky-800 hover:bg-sky-600 text-white p-1 rounded text-sm flex items-center liquid-button"
            >
              <FiDownload className="mr-1" />
              Download
            </button>
            {dropdownOpen && (
              <div className="absolute left-1 mt-2 w-48 bg-white border border-gray-300 rounded shadow-lg z-10">
                {dropdownOptions.map(option => (
                  <button
                    key={option.value}
                    onClick={option.onClick}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={toggleFilterForm}
            className="bg-green-800 hover:bg-green-600 text-white p-1 rounded text-sm flex items-center liquid-button"
          >
            <MdOutlineEmojiNature className="mr-1" />
            Custom Filter
          </button>
        </div>
      </div>

      {filterFormOpen && (
        <div
          className="absolute z-20 bg-white border border-gray-300 rounded shadow-lg mt-0"
          style={{
            top: '35%',
            left: '60%',
            transform: 'translate(-50%, -50%)',
            minWidth: '300px',
          }}
        >
          <CustomFilterForm
            columns={columnFields}
            onApplyFilter={handleApplyFilter}
            onClear={handleClearFilters} // Pass the clear filters function
            onClose={() => setFilterFormOpen(false)}
          />
        </div>
      )}

      <div className="ag-theme-alpine" style={{ height: "550px", width: "100%" }}>
        <AgGridReact
          rowData={rowData}
          columnDefs={customizedColumnDefs}
          defaultColDef={{
            sortable: true,
            editable: false,
            filter: true,
            floatingFilter: false,
            flex: 1,
          }}
          rowSelection="multiple"
          onGridReady={onGridReady}
          onSelectionChanged={(event) => setSelectedRows(event.api.getSelectedRows())}
          pagination={pagination}
          paginationPageSize={paginationPageSize}
          paginationPageSizeSelector={paginationPageSizeSelector}
        />
      </div>
    </div>
  );
};

export default DynamicGrid;



