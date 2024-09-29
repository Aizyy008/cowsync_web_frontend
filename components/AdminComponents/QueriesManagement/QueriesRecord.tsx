"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "../../AdminSidebar";
import Header from "../../Header";
import DynamicGrid from "../../../components/DynamicTable";
import ViewQuery from "../QueriesManagement/ViewQuery";
import { Query } from "../../../types/types"; // Adjust import based on your types
import CustomButton from "../../CustomButtons";
import { FaEye, FaTrash, FaEdit, FaPlus } from "react-icons/fa";
import noImage from "../../../assets/no-shop.png"; // Adjust if needed for queries
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AdminSidebar from "../../AdminSidebar";

const QueriesRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [queries, setQueries] = useState<Query[]>([]);
  const [viewingQuery, setViewingQuery] = useState<Query | null>(null);
  const [editingQuery, setEditingQuery] = useState<Query | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchAllQueries();
  }, []);

  const fetchAllQueries = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/retrieve-all-queries/`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();

      setQueries(data);
    } catch (error) {
      toast.error(
        "Error fetching records. Please check your internet connection",
        {
          position: "top-center",
          autoClose: 3000,
        }
      );
    }
  };

  const deleteQuery = async (queryID: number) => {
    if (window.confirm("Are you sure you want to delete this query record?")) {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/delete-query-response/${queryID}/`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        toast.success("Query record deleted successfully", {
          position: "top-center",
          autoClose: 3000,
        });
        window.location.reload();
        fetchAllQueries(); // Refresh records after deletion
      } catch (e) {
        toast.error(
          "Error deleting record. Please check your internet connection",
          {
            position: "top-center",
            autoClose: 3000,
          }
        );
      }
    }
  };

  const handleViewQuery = async (queryID: number) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/retrieve-query/${queryID}/`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setViewingQuery(data);
      setIsViewModalOpen(true);
    } catch (e) {
      toast.error(
        "Error fetching record. Please check your internet connection",
        {
          position: "top-center",
          autoClose: 3000,
        }
      );
    }
  };

  const filteredQueries = queries.filter((query) => {
    const queryContent = query.message?.toLowerCase() ?? ""; // Adjust based on the query structure
    return queryContent.includes(searchTerm.toLowerCase());
  });

  const columnDefs = [
    {
      headerName: "Select",
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    { headerName: "Query ID", field: "queryID" }, // Adjust field name
    { headerName: "Sender", field: "user_fullName" }, // Adjust field name
    { headerName: "Sender Mail", field: "query_mail" }, // Adjust field name
    { headerName: "Message", field: "message" }, // Adjust field name
    {
      headerName: "Query Status",
      field: "query_status",
      cellRenderer: (params: any) => {
        // Determine the display text based on query_status
        return params.value === "US" ? "Unsolved" : "Solved";
      },
    },
    {
      headerName: "Actions",
      field: "actions",
      cellRenderer: (params: any) => (
        <>
          <button
            onClick={() => handleViewQuery(params.data.queryID)}
            className="text-blue-500 hover:text-blue-700 mr-2"
          >
            <FaEdit />
          </button>
          <button
            onClick={() => deleteQuery(params.data.queryID)}
            className="text-red-500 hover:text-red-700"
          >
            <FaTrash />
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans leading-normal tracking-normal">
      <div className="sticky top-0 h-screen">
        <AdminSidebar />
      </div>
      <div className="flex flex-col w-full">
        <Header pageName="Queries Record" />

        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <DynamicGrid
            columnDefs={columnDefs}
            rowData={filteredQueries}
            fetchRows={fetchAllQueries}
            deleteRow={deleteQuery}
            viewRow={handleViewQuery}
            entityType="Query" 
            heading="Queries Record"
            fileName="QueriesRecord"
          />
        </div>
        {isViewModalOpen && viewingQuery && (
          <ViewQuery
            query={viewingQuery}
            onClose={() => {
              setIsViewModalOpen(false);
            }}
            fetchRecords={() => fetchAllQueries()}
          />
        )}
      </div>
      {/* <ToastContainer position="top-center" autoClose={5000} /> */}
    </div>
  );
};

export default QueriesRecord;
