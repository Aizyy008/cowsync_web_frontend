import React from "react";
import { SubscriptionPlan } from "../../../types/types";

interface ViewSubscriptionPlanProps {
  SubscriptionPlan: SubscriptionPlan;
  onClose: () => void;
}

const ViewSubscriptionPlan: React.FC<ViewSubscriptionPlanProps> = ({
  SubscriptionPlan,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
     <div className="bg-white rounded-lg p-8 w-full max-w-md shadow-lg transform transition-transform duration-300">
    <span
        className="absolute top-2 right-2 cursor-pointer text-gray-600 text-2xl"
        onClick={onClose} 
      >
        &times;
      </span>
        <h2 className="text-2xl text-center mb-4">SubscriptionPlan Details</h2>
        <div className="mb-4">
          <strong>ID:</strong> {SubscriptionPlan.subscriptionID}
        </div>
        <div className="mb-4">
          <strong>SubscriptionPlan Name:</strong>{" "}
          {SubscriptionPlan.subscription_plan_name == "BP"
            ? "Basic Plan"
            : SubscriptionPlan.subscription_plan_name == "SP"
            ? "Standard Plan"
            : SubscriptionPlan.subscription_plan_name == "GP"
            ? "Gold Plan"
            : SubscriptionPlan.subscription_plan_name == "PP"
            ? "Plantinum Plan"
            : "N/A"}
        </div>
        <div className="mb-4">
          <strong>Price:</strong>{" "}
          {SubscriptionPlan.subscription_plan_price
            ? SubscriptionPlan.subscription_plan_price
            : 0}
        </div>
        <div className="mb-4">
          <strong>Duration:</strong>{" "}
          {SubscriptionPlan.subscription_plan_duration == "M"
            ? "Monthly"
            : SubscriptionPlan.subscription_plan_duration == "Y"
            ? "Yearly"
            : "N/A"}
        </div>
        <div className="mb-4">
          <strong>Features</strong> {SubscriptionPlan.sensor_working}
        </div>
        <div className="mb-4">
          <strong>Status:</strong>{" "}
          {SubscriptionPlan.subscription_plan_status == "A"
            ? "Active"
            : SubscriptionPlan.subscription_plan_status == "I"
            ? "Inactive"
            : SubscriptionPlan.subscription_plan_status == "R"
            ? "Expired"
            : "N/A"}
        </div>
        <button
          onClick={onClose}
          className="w-full bg-blue-500 text-white px-4 py-2 rounded mt-6 transition duration-200 hover:bg-blue-600"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ViewSubscriptionPlan;
