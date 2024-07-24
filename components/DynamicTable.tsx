"use client";
import React, { useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { ColDef, GridApi, GridReadyEvent } from "ag-grid-community";
import Papa from "papaparse";

interface DynamicGridProps {
  columnDefs: ColDef[];
  rowData: any[];
  fetchRows: () => void;
  deleteRow: (id: number) => void;
  viewRow: ( id: number) => void;
  onImportCsv: (data: any[]) => void;
}

const DynamicGrid: React.FC<DynamicGridProps> = ({
  columnDefs,
  rowData,
  fetchRows,
  deleteRow,
  viewRow,
  onImportCsv,
}) => {
  const gridApiRef = useRef<GridApi | null>(null);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);

  const onGridReady = (params: GridReadyEvent) => {
    gridApiRef.current = params.api;
    fetchRows();
  };

  const onExportClick = () => {
    if (gridApiRef.current) {
      gridApiRef.current.exportDataAsCsv({ fileName: "data.csv" });
    }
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
  };

  const onDeleteSelectedClick = () => {
    if (window.confirm("Are you sure you want to delete selected farms?")) {
      selectedRows.forEach((row) => deleteRow(row.farmID));
      setSelectedRows([]);
    }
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

  return (
    <div className="overflow-x-auto">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-2 w-full">
          <button
            onClick={onExportClick}
            className="bg-blue-500 text-white p-1 rounded text-sm"
          >
            Export All
          </button>
          {selectedRows.length > 0 && (
            <>
              <button
                onClick={onExportSelectedClick}
                className="bg-blue-500 text-white p-1 rounded text-sm"
              >
                Export Selected
              </button>
              <button
                onClick={onDeleteSelectedClick}
                className="bg-red-500 text-white p-1 rounded text-sm"
              >
                Delete Selected
              </button>
            </>
          )}
          <input
            type="file"
            onChange={handleImportCsv}
            className="hidden"
            id="import-csv"
          />
          <label
            htmlFor="import-csv"
            className="bg-green-500 text-white p-1 rounded text-sm cursor-pointer"
          >
            Import CSV
          </label>
        </div>
      </div>

      <div className="ag-theme-alpine" style={{ height: "490px", width: "100%" }}>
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
