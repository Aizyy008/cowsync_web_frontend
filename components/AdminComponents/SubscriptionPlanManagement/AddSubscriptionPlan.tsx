import React, { useState, useEffect } from "react";
import { SubscriptionPlan } from "../../../types/types";

interface AddSubscriptionPlanModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addSubscriptionPlan: (SubscriptionPlan: SubscriptionPlan) => void;
  editSubscriptionPlan: (SubscriptionPlan: SubscriptionPlan) => void;
  editingSubscriptionPlan: SubscriptionPlan | null;
}

const AddSubscriptionPlanModal: React.FC<AddSubscriptionPlanModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addSubscriptionPlan,
  editSubscriptionPlan,
  editingSubscriptionPlan,
}) => {
  const initialSubscriptionPlanState: SubscriptionPlan = {
    id: "",
    planName: "",
    duration: null,
    planPrice: null,
    noOfFeatures: null,
    status: false,
    description: "",
    dateOfCreation: new Date().toISOString().split("T")[0],
  };

  const [SubscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan>(
    initialSubscriptionPlanState
  );
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (isModalOpen && !editingSubscriptionPlan) {
      setSubscriptionPlan(initialSubscriptionPlanState);
    } else if (editingSubscriptionPlan) {
      const editedSubscriptionPlan: SubscriptionPlan = {
        ...editingSubscriptionPlan,
        planPrice:
          editingSubscriptionPlan.planPrice === 0
            ? null
            : editingSubscriptionPlan.planPrice,
      };
      setSubscriptionPlan(editedSubscriptionPlan);
    }
  }, [isModalOpen, editingSubscriptionPlan]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const newSubscriptionPlan: SubscriptionPlan = {
      ...SubscriptionPlan,
      planPrice:
        SubscriptionPlan.planPrice !== null
          ? Number(SubscriptionPlan.planPrice)
          : null, // Ensure planPrice is a number or null
    };

    if (editingSubscriptionPlan) {
      editSubscriptionPlan(newSubscriptionPlan);
    } else {
      addSubscriptionPlan(newSubscriptionPlan);
    }

    setIsModalOpen(false);
  };

  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
        <h2 className="text-2xl font-bold mb-4">
          {editingSubscriptionPlan
            ? "Edit SubscriptionPlan"
            : "Add New SubscriptionPlan"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="id"
              >
                ID
              </label>
              <input
                type="text"
                id="id"
                value={SubscriptionPlan.id}
                readOnly
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="SubscriptionPlanName"
              >
                SubscriptionPlan Name
              </label>
              <input
                type="text"
                id="SubscriptionPlanName"
                value={SubscriptionPlan.planName}
                onChange={(event) =>
                  setSubscriptionPlan({
                    ...SubscriptionPlan,
                    planName: event.target.value,
                  })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="planPrice"
              >
                Plan Price
              </label>
              <input
                type="text"
                id="planPrice"
                value={
                  SubscriptionPlan.planPrice !== null
                    ? SubscriptionPlan.planPrice.toString()
                    : ""
                }
                onChange={(event) =>
                  setSubscriptionPlan({
                    ...SubscriptionPlan,
                    planPrice: Number(event.target.value),
                  })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>

            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="duration"
              >
                Duration
              </label>
              <input
                type="number"
                id="duration"
                value={
                  SubscriptionPlan.duration !== null
                    ? SubscriptionPlan.duration.toString()
                    : ""
                }
                onChange={(event) =>
                  setSubscriptionPlan({
                    ...SubscriptionPlan,
                    duration: Number(event.target.value),
                  })
                }
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="noOfFeatures"
              >
                No of Features
              </label>
              <input
                type="number"
                id="noOfFeatures"
                value={
                  SubscriptionPlan.noOfFeatures !== null
                    ? SubscriptionPlan.noOfFeatures.toString()
                    : ""
                }
                onChange={(event) =>
                  setSubscriptionPlan({
                    ...SubscriptionPlan,
                    noOfFeatures: Number(event.target.value),
                  })
                }
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="dateOfCreation"
              >
                Date of Creation
              </label>
              <input
                type="date"
                id="dateOfCreation"
                value={SubscriptionPlan.dateOfCreation}
                onChange={(event) =>
                  setSubscriptionPlan({
                    ...SubscriptionPlan,
                    dateOfCreation: event.target.value,
                  })
                }
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
                readOnly
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="description"
              >
                Features/Description
              </label>
              <textarea
                rows={5}
                cols={8}
                id="description"
                value={SubscriptionPlan.description}
                onChange={(event) =>
                  setSubscriptionPlan({
                    ...SubscriptionPlan,
                    description: event.target.value,
                  })
                }
                className="w-full p-2 border rounded"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              {editingSubscriptionPlan ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSubscriptionPlanModal;
