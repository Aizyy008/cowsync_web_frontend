"use client";
import React, { useRef, useState, useEffect } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { ColDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { FaEye, FaTrash } from 'react-icons/fa';
import Papa from 'papaparse';


interface DynamicGridProps {
  columnDefs: ColDef[];
  rowData: any[];
  fetchRows: () => void;
  deleteRow: (id: number) => void;
  viewRow: (id: number) => void;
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
      gridApiRef.current.exportDataAsCsv({ fileName: 'data.csv' });
    }
  };

  const onExportSelectedClick = () => {
    if (gridApiRef.current) {
      const selectedNodes = gridApiRef.current.getSelectedNodes();
      const selectedData = selectedNodes.map(node => node.data);
      const csv = Papa.unparse(selectedData);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', 'selected_data.csv');
      link.click();
    }
  };

  const onDeleteSelectedClick = () => {
    if (window.confirm('Are you sure you want to delete selected farms?')) {
      selectedRows.forEach(row => deleteRow(row.farmID));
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

  return (
    <div className="overflow-x-auto">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-4 w-full">
          <button onClick={onExportClick} className="bg-blue-500 text-white p-2 rounded">Export All</button>
          <button onClick={onExportSelectedClick} className="bg-blue-500 text-white p-2 rounded">Export Selected</button>
          <input
            type="file"
            onChange={handleImportCsv}
            className="hidden"
            id="import-csv"
          />
          <label htmlFor="import-csv" className="bg-green-500 text-white p-2 rounded cursor-pointer">Import CSV</label>
          <button onClick={onDeleteSelectedClick} className="bg-red-500 text-white p-2 rounded">Delete Selected</button>
        </div>
      </div>

      <div className="ag-theme-alpine" style={{ height: '400px', width: '100%' }}>
        <AgGridReact
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={{
            sortable: true,
            editable: false, 
            filter: true,
            floatingFilter: true,
            flex: 1,
          }}
          rowSelection="multiple"
          onGridReady={onGridReady}
          onSelectionChanged={(event) => setSelectedRows(event.api.getSelectedRows())}
          pagination={true}
        />
      </div>
    </div>
  );
};

export default DynamicGrid;