import React from 'react';
import { SubscriptionPlan } from '../../../types/types';

interface ViewSubscriptionPlanProps {
  SubscriptionPlan: SubscriptionPlan;
  onClose: () => void;
}

const ViewSubscriptionPlan: React.FC<ViewSubscriptionPlanProps> = ({ SubscriptionPlan, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl mb-4">SubscriptionPlan Details</h2>
        <div className="mb-4">
          <strong>ID:</strong> {SubscriptionPlan.id}
        </div>
        <div className="mb-4">
          <strong>SubscriptionPlan Name:</strong> {SubscriptionPlan.planName}
        </div>
        <div className="mb-4">
          <strong>Price:</strong> {SubscriptionPlan.planPrice ? SubscriptionPlan.planPrice.toString() : ''}
        </div>
        <div className="mb-4">
          <strong>Duration:</strong> {SubscriptionPlan.duration ? SubscriptionPlan.duration.toString() : ''}
        </div>
        <div className="mb-4">
          <strong>No of Features:</strong> {SubscriptionPlan.noOfFeatures ? SubscriptionPlan.noOfFeatures.toString() : ''}
        </div>
        <div className="mb-4">
          <strong>Features/Description:</strong> {SubscriptionPlan.description }
        </div>
        <div className="mb-4">
          <strong>Status:</strong> {SubscriptionPlan.status }
        </div>
        <button
          onClick={onClose}
          className="bg-blue-500 text-white px-4 py-2 rounded mt-4"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ViewSubscriptionPlan;
