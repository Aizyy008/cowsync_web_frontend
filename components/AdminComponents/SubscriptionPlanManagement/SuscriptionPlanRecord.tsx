"use client";
import React, { useState, useEffect } from "react";
import AdminSidebar from "../../AdminSidebar";
import Header from "../../Header";
import DynamicGrid from "../../DynamicTable";
import { SubscriptionPlan } from "../../../types/types";
import ViewSubscriptionPlan from "../SubscriptionPlanManagement/ViewSubscriptionPlanDetails";
import AddSubscriptionPlanModal from "./AddSubscriptionPlan"; // Import the AddSubscriptionPlanModal
import { FaEye, FaTrash, FaEdit, FaPlus } from "react-icons/fa";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Swal from "sweetalert2";

const SubscriptionPlanRecord: React.FC = () => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [subscriptionPlans, setSubscriptionPlans] = useState<
    SubscriptionPlan[]
  >([]);
  const [viewingSubscriptionPlan, setViewingSubscriptionPlan] =
    useState<SubscriptionPlan | null>(null);
  const [editingSubscriptionPlan, setEditingSubscriptionPlan] =
    useState<SubscriptionPlan | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch subscription plan records when component mounts
  useEffect(() => {
    fetchSubscriptionPlanRecords();
  }, []);

  // Function to fetch subscription plan records
  const fetchSubscriptionPlanRecords = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/getAllSubscriptionPlans/`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setSubscriptionPlans(data);
    } catch (error) {
      toast.error(
        "Failed to fetch subscription records. Please check your internet connection"
      );
    }
  };

  // Function to delete a subscription plan record
  const deleteSubscriptionPlan = async (subscriptionID: number) => {
    
    const result = await Swal.fire({
      title: 'Are you sure to delete subscription record?',
      text: 'You won’t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });
     if(result.isConfirmed){
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/deleteSubscriptionPlan/${subscriptionID}/`,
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
        toast.success("Subscription plan record deleted successfully");
        setTimeout(() => {
          fetchSubscriptionPlanRecords(); // Refresh records after deletion
        }, 3000); // Delay of 2 seconds
      } catch (e) {
        toast.error(
          "Failed to delete subscription plan record. Please check your internet connection"
        );
      }
     }

  };

  // Function to handle viewing a subscription plan record
  const handleViewSubscriptionPlan = async (subscriptionID: number) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/getSubscriptionPlanRecord/${subscriptionID}/`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setViewingSubscriptionPlan(data);
      setIsViewModalOpen(true);
    } catch (e) {
      toast.error(
        "Failed to fetch subscription plan record. Please check your internet connection"
      );
    }
  };

  // Function to handle editing a subscription plan record
  const handleEditSubscriptionPlan = async (subscriptionID: number) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/getSubscriptionPlanRecord/${subscriptionID}/`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setEditingSubscriptionPlan(data);
      setIsAddModalOpen(true);
    } catch (e) {
      toast.error(
        "Failed to fetch subscription plan record. Please check your internet connection"
      );
    }
  };

  // Function to open the add subscription plan modal
  const handleAddSubscriptionPlan = () => {
    setEditingSubscriptionPlan(null);
    setIsAddModalOpen(true);
  };

  // Function to save subscription plan and refresh records
  const handleSaveSubscriptionPlan = (subscriptionPlan: SubscriptionPlan) => {
    fetchSubscriptionPlanRecords(); // Refresh the subscription plan records after saving
  };

  // Filter subscription plans based on search term
  const filteredSubscriptionPlans = subscriptionPlans.filter((plan) =>
    plan.subscription_plan_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const subscriptionPlanNameFormatter = (params: { value: any }) => {
    const subscription_plan_name = params.value;
    return subscription_plan_name === "BP"
      ? "Basic Plan"
      : subscription_plan_name === "SP"
      ? "Standard Plan"
      : subscription_plan_name === "GP"
      ? "Gold Plan"
      : subscription_plan_name === "PP"
      ? "Platinum Plan"
      : "N/A";
  };

  const subscriptionDurationFormatter = (params: { value: any }) => {
    const subscription_plan_duration = params.value;
    return subscription_plan_duration === "M"
      ? "Monthly"
      : subscription_plan_duration === "Y"
      ? "Yearly"
      : "N/A";
  };

  const subscriptionStatusFormatter = (params: { value: any }) => {
    const subscription_plan_status = params.value;
    return subscription_plan_status === "A"
      ? "Active"
      : subscription_plan_status === "I"
      ? "Inactive"
      : subscription_plan_status === "R"
      ? "Expired"
      : "N/A";
  };
  // Column definitions for DynamicGrid
  const columnDefs = [
    {
      headerName: "Select",
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      headerName: "ID",
      field: "subscriptionID",
    },
    {
      headerName: "Subscription Plan Name",
      field: "subscription_plan_name",
      valueFormatter: subscriptionPlanNameFormatter,
    },
    { headerName: "Price (Rs.)", field: "subscription_plan_price" },
    {
      headerName: "Plan Validity",
      field: "subscription_plan_duration",
      valueFormatter: subscriptionDurationFormatter,
    },
    { headerName: "Description", field: "sensor_working" },
    {
      headerName: "Status",
      field: "subscription_plan_status",
      valueFormatter: subscriptionStatusFormatter,
    },

    {
      headerName: "Actions",
      field: "actions",
      cellRenderer: (params: any) => (
        <>
          <button
            onClick={() =>
              handleViewSubscriptionPlan(params.data.subscriptionID)
            }
            className="text-blue-500 hover:text-blue-700 mr-2"
          >
            <FaEye />
          </button>
          <button
            onClick={() =>
              handleEditSubscriptionPlan(params.data.subscriptionID)
            }
            className="text-yellow-500 hover:text-yellow-700 mr-2"
          >
            <FaEdit />
          </button>
          <button
            onClick={() => deleteSubscriptionPlan(params.data.subscriptionID)}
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
        <Header pageName="Subscriptions Record" />
        <div className="bg-gray-100 p-6 pt-0 flex-grow">
          <DynamicGrid
            columnDefs={columnDefs}
            rowData={filteredSubscriptionPlans}
            fetchRows={fetchSubscriptionPlanRecords}
            deleteRow={deleteSubscriptionPlan}
            viewRow={handleViewSubscriptionPlan}
            entityType="Subscription" 
            heading="Subscriptions Record"
            fileName="SubscriptionsRecord"
            addButton={
              <button
                onClick={() => {
                  setEditingSubscriptionPlan(null);
                  setIsAddModalOpen(true);
                }}
                className="bg-sky-800 hover:bg-sky-600 text-white   text-xm p-1  rounded text-sm cursor-pointer liquid-button"
              >
                <FaPlus className="inline-block mr-1 p-1 rounded text-lg cursor-pointer" />{" "}
                Add New Subscription Plan
              </button>
            }
          />
        </div>

        {isViewModalOpen && viewingSubscriptionPlan && (
          <ViewSubscriptionPlan
            SubscriptionPlan={viewingSubscriptionPlan}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}

        {isAddModalOpen && (
          <AddSubscriptionPlanModal
            isModalOpen={isAddModalOpen}
            setIsModalOpen={setIsAddModalOpen}
            addSubscriptionPlan={handleSaveSubscriptionPlan}
            editSubscriptionPlan={handleSaveSubscriptionPlan}
            editingSubscriptionPlan={editingSubscriptionPlan}
            setEditingSubscriptionPlan={setEditingSubscriptionPlan}
          />
        )}
      </div>
      <ToastContainer position="top-center" autoClose={2000} />
    </div>
  );
};

export default SubscriptionPlanRecord;
