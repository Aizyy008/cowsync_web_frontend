import React, { useRef, useState, useEffect } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { ColDef, GridApi, GridReadyEvent } from "ag-grid-community";
import { FiDownload } from "react-icons/fi";
import { MdOutlineEmojiNature } from "react-icons/md";
import { RiDeleteBin6Line } from "react-icons/ri";
import Papa from "papaparse";
import CustomFilterForm from "../components/CustomFilterForm"; // Import the CustomFilterForm component
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "react-toastify";
import Swal from "sweetalert2";


interface DynamicGridProps {
  columnDefs: ColDef[];
  rowData: any[];
  fetchRows: () => void;
  deleteRow: (id: number) => void;
  viewRow: (id: number) => void;
  addButton?: React.ReactNode;
  entityType: string;
  heading: string;
  fileName: string;
}

type EntityType = "Farm" | "Shop" | "Medicine" | "User" | "Cow" | "CowMilk" | "Subscription" | "Queries" | "Blog";

const entityApiEndpointMap: Record<EntityType, string> = {
  Farm: `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-multiple-farms/`,
  Shop: `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-multiple-shops/`,
  Medicine: `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-multiple-medicines/`,
  User: `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-multiple-users/`,
  Cow: `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-multiple-cows/`,
  CowMilk: `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-multiple-cow-milks/`,
  Subscription: `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-multiple-subscriptions/`,
  Queries: `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-multiple-queries/`,
  Blog: `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-multiple-blogs/`,
};


const DynamicGrid: React.FC<DynamicGridProps> = ({
  columnDefs,
  rowData,
  fetchRows,
  deleteRow,
  viewRow,
  addButton,
  entityType,
  heading,
  fileName
}) => {
  const gridApiRef = useRef<GridApi | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [quickFilterValue, setQuickFilterValue] = useState("");
  const [filterFormOpen, setFilterFormOpen] = useState(false);
  const [filters, setFilters] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectedBlogIds, setSelectedBlogIds] = useState<number[]>([]);


  const columnFields: string[] = columnDefs
    .map(col => col.field)
    .filter((field): field is string => field !== undefined);

  const onGridReady = (params: GridReadyEvent) => {
    gridApiRef.current = params.api;
    fetchRows();
  };



  const applyQuickFilter = (filterText: string) => {
    if (gridApiRef.current) {
      gridApiRef.current.setGridOption('quickFilterText', filterText);
    }
  };

  const onExportClick = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const formatDateTime = (date: Date) => {
    const pad = (n: number) => (n < 10 ? `0${n}` : n);
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    return `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
  };
  const dateTime = formatDateTime(new Date());
  const handleExportToCSV = () => {
    if (gridApiRef.current) {
      const selectedNodes = gridApiRef.current.getSelectedNodes();
      const dataToExport = selectedNodes.length > 0
        ? selectedNodes.map(node => node.data)
        : rowData;

      const columnHeaders = columnDefs
        .filter(col => !['Select', 'Image', 'Actions'].includes(col.headerName!))
        .map(col => col.headerName ?? '');

      const csvData = [
        columnHeaders,
        ...dataToExport.map(row =>
          columnDefs
            .filter(col => !['Select', 'Image', 'Actions'].includes(col.headerName!))
            .map(col => row[col.field as keyof typeof row]) // Use keyof to ensure type safety
        )
      ];

      // Convert the CSV data to a string
      const csv = Papa.unparse(csvData);

      // Create and download the CSV file
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.setAttribute("download", `${fileName}_${dateTime}.csv`);
      link.click();
    }
    setDropdownOpen(false);
  };




  const handleExportToPDF = () => {

    if (gridApiRef.current) {
      const selectedNodes = gridApiRef.current.getSelectedNodes();
      const csvData = gridApiRef.current.getDataAsCsv({ onlySelected: selectedNodes.length > 0 });
      const parsedData = Papa.parse(csvData!, { header: true });
      const dateTime = formatDateTime(new Date());

      const filteredData = parsedData.data!.map((row: any) => {
        const { Select, Image, Actions, ...rest } = row;
        return Object.fromEntries(
          Object.entries(rest).map(([key, value]) => [key, value || ''])
        );
      });

      const columnHeaders = columnDefs
        .filter(col => !['Select', 'Image', 'Actions'].includes(col.headerName!))
        .map(col => col.headerName ?? '');

     const doc = new jsPDF();

   // Calculate the table position for alignment with the file name
    const tableTopPosition = 20; // You can adjust this value if needed
    const tableHeight = 180; // Assuming the table takes up a height of 180, adjust as necessary
    
    // Set font size for title (file name) and date time
    const fontSize = 10;
    const smallerFontSize = fontSize - 2;

    

    // Set date-time with a smaller font size
    doc.setFontSize(smallerFontSize);
  doc.text(`${dateTime} `, 173, tableTopPosition + 15);


    // Add the dynamic file name as the bold and centered title
    doc.setFontSize(fontSize);
    doc.setFont("helvetica", "bold");
    doc.text(fileName, doc.internal.pageSize.width / 2, tableTopPosition + 10, { align: 'center' });

      autoTable(doc, {
        head: [columnHeaders],
        body: filteredData.map(row => columnHeaders.map(header => row[header] || '')),
       startY: tableTopPosition + 20, // Table starts below the dynamic file name
      margin: { top: 10, left: 10, right: 10 },
    });

      doc.save(`${fileName}_${dateTime}.pdf`);
    }
    setDropdownOpen(false);
  };


  const onDeleteSelectedClick = async () => {
    const apiUrl = entityApiEndpointMap[entityType as EntityType]; // Use the safe mapping

    const result = await Swal.fire({
      title: `Are you sure to delete ${entityType.toLowerCase()} record(s)?`,
      text: 'You won’t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        let body;
      switch (entityType) {
        case "Farm":
          body = { farmIDs: selectedIds };
          break;
        case "Shop":
          body = { shopIDs: selectedIds };
          break;
        case "Medicine":
          body = { medicineIDs: selectedIds };
          break;
        case "User":
          body = { userIDs: selectedIds };
          break;
        case "Cow":
          body = { cowIDs: selectedIds };
          break;
        case "CowMilk":
          body = { milkIDs: selectedIds };
          break;
        case "Subscription":
          body = { subscriptionIDs: selectedIds };
          break;
        case "Queries":
          body = { queryIDs: selectedIds };
          break;
        case "Blog":
          body = { sr_no_list: selectedBlogIds };
          break;
        default:
          body = {};
      }
    
        const response = await fetch(apiUrl, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          toast.error(`Failed to delete selected ${entityType.toLowerCase()}s record. Please try again later`);
        } else {
          toast.success(`Selected  ${entityType.toLowerCase()}s record deleted successfully. `);
          setTimeout(() => {
            window.location.reload();
            fetchRows(); // Refresh the table after deletion
          }, 3000); // Delay of 3 seconds

        }
      } catch (error) {
        toast.error(`Failed to delete selected  ${entityType.toLowerCase()}s record. Check your internet connection`);
        console.error("Error:", error);
      }
    }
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


  const idMapping: Record<string, string> = {
    farm: 'farmID',
    shop: 'shopID',
    medicine: 'medicine_id',
    subscription: 'subscriptionID',
    user: 'id',
    query: 'queryID',
    cow: 'cowID',
    milk: 'milkID',
  };
  
  const handleSelectionChange = (event: { api: { getSelectedNodes: () => any; }; }) => {
    const selectedNodes = event.api.getSelectedNodes();
  
    const key = idMapping[entityType.toLowerCase()]; // Get the dynamic key based on entityType
  
    // Extract selected IDs based on the dynamic key
    const selectedIds = selectedNodes.map((node: { data: { [key: string]: any; }; }) => node.data[key]);
    // Extract `sr_no` values specifically for blogs
    const selectedBlogSrNos = selectedNodes
      .filter((node: { data: any; }) => node.data?.sr_no) // Check if `sr_no` exists
      .map((node: { data: { sr_no: any; }; }) => node.data.sr_no);
  
    
      setSelectedBlogIds((prevBlogIds) => {
        const updatedBlogIds = new Set(prevBlogIds); // Start with the previous state
        selectedBlogSrNos.forEach((sr_no:number) => updatedBlogIds.add(sr_no)); // Add new IDs
        return Array.from(updatedBlogIds); // Convert the set back to an array
    });
  

     // Debugging: Log the extracted `sr_no` values
    // Update state or perform actions
    setSelectedIds(selectedIds);
    setSelectedRows(selectedNodes.map((node: { data: any; }) => node.data));
    // Maintain a set of selected blog IDs to ensure uniqueness
  };
  
  

  return (
    <div className="overflow-x-auto">
      <style jsx>{`
        .ag-theme-alpine {
          '--ag-background-color': 'rgba(0, 0, 0, 0.5)
',
          '--ag-header-background-color': 'rgba(0, 0, 0, 0.03)',
          '--ag-odd-row-background-color': 'rgba(0, 0, 0, 0.03)',
        }
      `}</style>
      <div
        className="flex items-center justify-between p-4 relative"
        style={{
          background: 'linear-gradient(145deg, #00A3FF, #4B0082, #001F54)', // Gradient from cyan to deep indigo and dark blue
          border: '1px solid rgba(255, 255, 255, 0.3)',
          WebkitBackdropFilter: 'blur(12px)',
          padding: '12px 24px',
          fontWeight: '600',
          textShadow: '0 2px 5px rgba(0, 0, 0, 0.3)',
        }}

      >
        <div className="flex items-center space-x-2 liquid-button">
          <h2 className="bg-transparent text-white p-1 rounded text-md flex items-center liquid-button">
            {addButton}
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

          {selectedRows.length > 0 && (
            <button
              onClick={() => onDeleteSelectedClick()}
              className="bg-red-600 hover:bg-red-400 text-white p-1 rounded text-sm flex items-center liquid-button"
            >
              <RiDeleteBin6Line className="mr-1" />
              Delete Selected
            </button>
          )}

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
          onSelectionChanged={handleSelectionChange} // Use the new function here
          pagination={pagination}
          paginationPageSize={paginationPageSize}
          paginationPageSizeSelector={paginationPageSizeSelector}
        />
      </div>
    </div>
  );
};

export default DynamicGrid;


