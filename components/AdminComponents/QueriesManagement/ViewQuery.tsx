"use client";

import React, { useState } from "react";
import { Query } from "../../../types/types"; // Adjust import based on your types
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface ViewQueryProps {
  query: Query;
  onClose: () => void;
  fetchRecords: () => void;
}

const ViewQuery: React.FC<ViewQueryProps> = ({
  query,
  onClose,
  fetchRecords,
}) => {
  const [adminResponse, setAdminResponse] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleResponseChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setAdminResponse(event.target.value);
    if (error) {
      setError(""); // Clear error message when user starts typing
    }
  };

  const validateForm = (): boolean => {
    if (adminResponse.trim() === "") {
      setError("Response cannot be empty.");
      return false;
    }
    return true;
  };

  const handleSendResponse = async () => {
    if (!validateForm()) {
      return; // Do not proceed if validation fails
    }
    try {
      const response: Response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/send-query-response/${query.queryID}/${query.query_mail}/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ response: adminResponse }),
        }
      );
      if (!response.ok) {
        toast.error("Server Error", {
          position: "top-center",
          autoClose: 1000,
        });
      } else {
        // Handle success (e.g., show a message or refresh data)
        toast.success("Query sent successfully.", {
          position: "top-center",
          autoClose: 1000,
        });
        // Delay closing the modal to ensure the toast message is visible
        setTimeout(() => {
          onClose();
          fetchRecords(); // Refresh the records after closing the modal
        }, 1000); // Match the autoClose time of the toast
        query.query_status = "S";
      }
    } catch (error) {
      toast.error(
        "Error sending response. Please check your internet connection",
        {
          position: "top-center",
          autoClose: 1000,
        }
      );
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        
        <h2 className="text-2xl text-center mb-4">Query Details</h2>
        
        <div className="mb-4">
          <strong>ID:</strong> {query.queryID}
        </div>
        <div className="mb-4">
          <strong>Sender:</strong> {query.user_fullName}
        </div>
        <div className="mb-4">
          <strong>Message:</strong> {query.message}
        </div>
        <div className="mb-4">
          <strong>Response:</strong>
          <textarea
            value={adminResponse}
            onChange={handleResponseChange}
            rows={4}
            className={`w-full border ${
              error ? "border-red-500" : "border-gray-300"
            } rounded p-2 mt-2`}
            placeholder="Enter your response here"
          />
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="bg-gray-500 text-white px-4 py-2 rounded"
          >
            Close
          </button>
          <button
            onClick={handleSendResponse}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Send Response
          </button>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default ViewQuery;
