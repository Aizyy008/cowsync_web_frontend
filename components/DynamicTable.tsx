import React, { useRef, useState, useEffect } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { ColDef, GridApi, GridReadyEvent } from "ag-grid-community";
import { FiDownload } from "react-icons/fi";
import { MdOutlineEmojiNature } from "react-icons/md";
import { FaUserPlus, FaUserFriends } from "react-icons/fa";
import Papa from "papaparse";

interface DynamicGridProps {
  columnDefs: ColDef[];
  rowData: any[];
  fetchRows: () => void;
  deleteRow: (id: number) => void;
  viewRow: (id: number) => void;
  onImportCsv: (data: any[]) => void;
  addButton?: React.ReactNode; // Add this line
  heading: string;
}

const DynamicGrid: React.FC<DynamicGridProps> = ({
  columnDefs,
  rowData,
  fetchRows,
  deleteRow,
  viewRow,
  onImportCsv,
  addButton,
  heading 
}) => {
  const gridApiRef = useRef<GridApi | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const onGridReady = (params: GridReadyEvent) => {
    gridApiRef.current = params.api;
    fetchRows();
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
    if (window.confirm("Are you sure you want to delete selected farms?")) {
      selectedRows.forEach((row) => deleteRow(row.farmID));
      setSelectedRows([]);
    }
    setDropdownOpen(false);
  };

  const handleImportCsv = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          onImportCsv(results.data);
        },
        error: (error) => {
          console.error("Error importing CSV:", error);
        },
      });
    }
  };

  const dropdownOptions = [
    { value: 'exportToCSV', label: 'Export to CSV', onClick: handleExportToCSV },
    ...(selectedRows.length > 0 ? [
      { value: 'exportSelected', label: 'Export Selected to CSV', onClick: onExportSelectedClick },
      { value: 'deleteSelected', label: 'Delete Selected', onClick: onDeleteSelectedClick },
    ] : [])
  ];

  // enables pagination in the grid
  const pagination = true;

  // sets 10 rows per page (default is 100)
  const paginationPageSize = 10;

  // allows the user to select the page size from a predefined list of page sizes
  const paginationPageSizeSelector = [10, 20, 50, 100];

  // Custom column definitions based on column header
  const customizedColumnDefs = columnDefs.map((colDef) => {
    if (colDef.headerName === "Select") {
      return {
        ...colDef,
        headerName: "", // Make Select header empty
        sortable: false,
        filter: false,
        floatingFilter: false,
        width: 30, // Minimized width for the column
        minWidth: 30, // Ensures column doesn't shrink below this width
        maxWidth: 50, // Optional: you can set a maximum width if needed
      };
    }
    if (colDef.headerName === "Actions") {
      return {
        ...colDef,
        sortable: false,
        filter: false,
        floatingFilter: false,
        width: colDef.width || 100, // Use original width or default width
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
      
        '--ag-background-color': 'rgba(0, 0, 0, 0.5)', // Background color with opacity
        '--ag-header-background-color': 'rgba(0, 0, 0, 0.03)', // Header background color
        '--ag-odd-row-background-color': 'rgba(0, 0, 0, 0.03)', // Odd row background color

        }
      `}</style>
      <div
        className="flex items-center justify-between p-4 relative"
        style={{ background: 'linear-gradient(to bottom, #0165b8, #0165b8)' }}
      >
        <div className="flex items-center space-x-2 liquid-button">
          <h2 className="bg-transparent text-white p-1 rounded text-md flex items-center liquid-button">
            <FaUserFriends className="mr-1 " /> {heading}
          </h2>
        </div>
        <div className="flex items-center space-x-2">
          {addButton} {/* Rendered the add button */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={onExportClick}
              className="bg-sky-800 hover:bg-sky-600 text-white p-1 rounded text-sm flex items-center liquid-button"
            >
              <FiDownload className="mr-1" />
              Download
            </button>
            {dropdownOpen && (
              <div className="absolute left-1 mt-2 w-48 bg-white border border-gray-300 rounded shadow-lg z-10 ">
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
          <input
            type="file"
            onChange={handleImportCsv}
            className="hidden "
            id="import-csv"
          />
          <label
            htmlFor="import-csv"
            className="bg-sky-800 hover:bg-sky-600 text-white p-1 rounded text-sm cursor-pointer flex items-center liquid-button"
          >
            <FaUserPlus className="mr-1 " />
            Import from CSV
          </label>
        </div>
      </div>

      <div className="ag-theme-alpine " style={{ height: "550px", width: "100%" }}>
        <AgGridReact
          rowData={rowData}
          columnDefs={customizedColumnDefs}
          defaultColDef={{
            sortable: true,
            editable: false, // Set editable to false
            filter: true,
            floatingFilter: true,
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
