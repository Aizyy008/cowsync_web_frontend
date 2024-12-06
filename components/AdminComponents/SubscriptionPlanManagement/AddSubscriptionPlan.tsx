"use client";
import React, { useState, useEffect, FormEvent } from "react";
import { SubscriptionPlan } from "../../../types/types"; 
import { toast, Toaster } from 'react-hot-toast';
import "react-toastify/dist/ReactToastify.css";

interface AddSubscriptionPlanModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addSubscriptionPlan: (SubscriptionPlan: SubscriptionPlan) => void;
  editSubscriptionPlan: (SubscriptionPlan: SubscriptionPlan) => void;
  editingSubscriptionPlan: SubscriptionPlan | null;
  setEditingSubscriptionPlan: React.Dispatch<
    React.SetStateAction<SubscriptionPlan | null>
  >;
}

const AddSubscriptionPlanModal: React.FC<AddSubscriptionPlanModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addSubscriptionPlan,
  editSubscriptionPlan,
  editingSubscriptionPlan,
  setEditingSubscriptionPlan,
}) => {
  const initialSubscriptionPlanState: SubscriptionPlan = {
    subscriptionID: "",
    subscription_plan_name: "",
    subscription_plan_duration: "M",
    subscription_plan_price: null,
    subscription_plan_status: "A",
    sensor_working: "",
    iot_device: 0,
  };

  const [SubscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan>(
    initialSubscriptionPlanState
  );
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isModalOpen) {
      if (editingSubscriptionPlan) {
        setSubscriptionPlan(editingSubscriptionPlan);
      } else {
        setSubscriptionPlan(initialSubscriptionPlanState);
      }
      return () => {
        setSubscriptionPlan(initialSubscriptionPlanState);
      };
    }
  }, [isModalOpen, editingSubscriptionPlan]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    if (!SubscriptionPlan.subscription_plan_name) {
      newErrors.subscription_plan_name = "Plan Name is required.";
      isValid = false;
    }
    if (SubscriptionPlan.subscription_plan_price! <= 0) {
      newErrors.subscription_plan_price =
        "Plan Price must be greater than zero.";
      isValid = false;
    }
    if (!SubscriptionPlan.subscription_plan_duration) {
      newErrors.subscription_plan_duration = "Duration is required.";
      isValid = false;
    }
    if (!SubscriptionPlan.subscription_plan_status) {
      newErrors.subscription_plan_status = "Status is required.";
      isValid = false;
    }
    if (!SubscriptionPlan.iot_device) {
      newErrors.iot_device = "IoT Device must be selected.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const fetchAllSubscriptionPlans = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/getAllSubscriptionPlans/`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setSubscriptionPlan(data);
    } catch (e) {
      toast.dismiss();
      toast.error(
        "Error fetching subscription plans. Check your internet connection"
      );
    }
  };

  const addOrUpdateSubscriptionPlan = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (validateForm()) {
      setLoading(true);
      const formData = new FormData();

      formData.append("iot_device", SubscriptionPlan.iot_device.toString());
      formData.append(
        "subscription_plan_name",
        SubscriptionPlan.subscription_plan_name.toString()
      );
      formData.append(
        "subscription_plan_duration",
        SubscriptionPlan.subscription_plan_duration
      );
      formData.append(
        "subscription_plan_price",
        SubscriptionPlan.subscription_plan_price!.toString()
      );
      formData.append(
        "subscription_plan_status",
        SubscriptionPlan.subscription_plan_status
      );

      try {
        const url = editingSubscriptionPlan
          ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/updateSubscriptionPlan/${SubscriptionPlan.subscriptionID}/`
          : `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/addSubscriptionPlan/`;

        const method = editingSubscriptionPlan ? "PUT" : "POST";
        const response = await fetch(url, {
          method: method,
          body: formData,
        });

        const responseText = await response.text();
        if (response.ok) {
          const data = JSON.parse(responseText);

          if (editingSubscriptionPlan) {
            editSubscriptionPlan(data);
          } else {
            addSubscriptionPlan(data);
          }
          toast.dismiss();
          toast.success(
            editingSubscriptionPlan
              ? "Subscription data is updated"
              : "Subscription data is added",
            
          );

          setSubscriptionPlan(initialSubscriptionPlanState);
            setIsModalOpen(false);
            setLoading(false);
         
        } else {
          const errorMessage = await response.text();
          toast.dismiss();
          toast.error("Error submitting form. Please try again");
          setSubscriptionPlan(initialSubscriptionPlanState);
          setIsModalOpen(false);
          setLoading(false);
        }
      } catch (error) {
        toast.dismiss();
        toast.error(
          "Error submitting form. Please check your internet connection."
        );
        setSubscriptionPlan(initialSubscriptionPlanState);
        setIsModalOpen(false);
        setLoading(false);
      }
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;

    // Validate numeric input and maximum length
    const numericValue = value.replace(/[^0-9]/g, ""); // Remove non-numeric characters
    const maxLength = 5;
    let errorMessage = "";

    if (numericValue.length > maxLength) {
      errorMessage = `Maximum length is ${maxLength} digits.`;
    }

    setErrors((prevErrors) => ({
      ...prevErrors,
      subscription_plan_price: errorMessage,
    }));

    if (!errorMessage) {
      setSubscriptionPlan({
        ...SubscriptionPlan,
        subscription_plan_price: Number(numericValue),
      });
    }
  };

  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
      <span
        className="absolute top-2 right-2 cursor-pointer text-gray-600 text-2xl"
        onClick={() => {
          setIsModalOpen(false)
          setErrors({});
        }}
      >
        &times;
      </span>
        <h2 className="text-2xl text-center font-bold mb-4">
          {editingSubscriptionPlan
            ? "Edit Subscription Plan"
            : "Add New Subscription Plan"}
        </h2>

        <form
          onSubmit={addOrUpdateSubscriptionPlan}
          className="space-y-4"
          encType="multipart/form-data"
        >
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="subscriptionPlanName"
              >
                Plan Name
              </label>
              <select
                id="subscriptionPlanName"
                value={SubscriptionPlan.subscription_plan_name}
                onChange={(event) =>
                  setSubscriptionPlan({
                    ...SubscriptionPlan,
                    subscription_plan_name: event.target.value,
                  })
                }
                className={`w-full p-2 border rounded ${
                  errors.subscription_plan_name ? "border-red-500" : ""
                }`}
              >
                <option value="" disabled>
                  Select Plan
                </option>
                <option value="BP">Basic Plan</option>
                <option value="SP">Standard Plan</option>
                <option value="GP">Gold Plan</option>
                <option value="PP">Platinum Plan</option>
              </select>
              {errors.subscription_plan_name && (
                <p className="text-red-500 text-sm">
                  {errors.subscription_plan_name}
                </p>
              )}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="planPrice"
              >
                Plan Price
              </label>
              <input
                type="number"
                id="planPrice"
                value={SubscriptionPlan.subscription_plan_price!}
                onChange={handleInputChange}
                className={`w-full p-2 border rounded ${
                  errors.subscription_plan_price ? "border-red-500" : ""
                }`}
              />
              {errors.subscription_plan_price && (
                <p className="text-red-500 text-sm">
                  {errors.subscription_plan_price}
                </p>
              )}
            </div>

            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="planDuration"
              >
                Duration
              </label>
              <select
                id="planDuration"
                value={SubscriptionPlan.subscription_plan_duration}
                onChange={(event) =>
                  setSubscriptionPlan({
                    ...SubscriptionPlan,
                    subscription_plan_duration: event.target.value,
                  })
                }
                className={`w-full p-2 border rounded ${
                  errors.subscription_plan_duration ? "border-red-500" : ""
                }`}
              >
                <option value="">Select duration</option>
                <option value="M">Monthly</option>
                <option value="Y">Yearly</option>
              </select>
              {errors.subscription_plan_duration && (
                <p className="text-red-500 text-sm">
                  {errors.subscription_plan_duration}
                </p>
              )}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="planStatus"
              >
                Status
              </label>
              <select
                id="planStatus"
                value={SubscriptionPlan.subscription_plan_status}
                onChange={(event) =>
                  setSubscriptionPlan({
                    ...SubscriptionPlan,
                    subscription_plan_status: event.target.value,
                  })
                }
                className={`w-full p-2 border rounded ${
                  errors.subscription_plan_status ? "border-red-500" : ""
                }`}
              >
                <option value="">Select Status</option>
                <option value="A">Active</option>
                <option value="I">Inactive</option>
              </select>
              {errors.subscription_plan_status && (
                <p className="text-red-500 text-sm">
                  {errors.subscription_plan_status}
                </p>
              )}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="iotDevice"
              >
                IoT Device
              </label>
              <select
                id="iotDevice"
                value={SubscriptionPlan.iot_device || ""}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setSubscriptionPlan({
                    ...SubscriptionPlan,
                    iot_device: value,
                  });
                }}
                className={`w-full p-2 border rounded ${
                  errors.iot_device ? "border-red-500" : ""
                }`}
              >
                <option value="" disabled>
                  Select Sensor Working
                </option>
                <option value="1">Temperature & Humidity, Gyroscope</option>
                <option value="2">
                  Temperature & Humidity, Gyroscope, GPS
                </option>
                <option value="3">
                  Temperature & Humidity, Gyroscope, Blood Oxygen, GPS
                </option>
              </select>
              {errors.iot_device && (
                <p className="text-red-500 text-sm">{errors.iot_device}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-4 mt-4">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setErrors({});
              }}
              className="px-4 py-2 bg-gray-500 text-white rounded mr-2"
            >
              Cancel
            </button>

            <button
  type="submit"
  className={`px-4 py-2 flex items-center justify-center gap-2 bg-blue-500 text-white rounded hover:bg-blue-600 ${
    loading ? 'opacity-50 cursor-not-allowed' : ''
  }`}
  disabled={loading}
>
  {loading ? (
    <>
      <svg
        className="animate-spin h-5 w-5 text-white"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v4a4 4 0 100 8V4z"
        ></path>
      </svg>
      <span>{editingSubscriptionPlan ? 'Updating Subscription Plan' : 'Adding Subscription Plan'}</span>
    </>
  ) : (
    <span>{editingSubscriptionPlan ? 'Update Subscription Plan' : 'Add Subscription Plan'}</span>
  )}
</button>



          </div>
        </form>
      </div>
       <Toaster position="top-center"  /> 
    </div>
  );
};

export default AddSubscriptionPlanModal;
