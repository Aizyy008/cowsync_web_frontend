'use client';

import React, { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { VetDoctor } from "../../../types/types";
import noUserImage from "../../../assets/no-user-image.png";
import { toast, Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css'; // Import the CSS for react-toastify
import Image from "next/image";


interface AddVetDoctorProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addVetDoctor: (VetDoctor: VetDoctor) => void;
  editVetDoctor: (VetDoctor: VetDoctor) => void;
  editingVetDoctor: VetDoctor | null;
  setEditingVetDoctor: React.Dispatch<React.SetStateAction<VetDoctor | null>>
}

const AddVetDoctorModal: React.FC<AddVetDoctorProps> = ({
  isModalOpen,
  setIsModalOpen,
  addVetDoctor,
  editVetDoctor,
  editingVetDoctor,
  setEditingVetDoctor
}) => {
  const initialVetDoctorState: VetDoctor = {
    veterinarianID: 0,
    first_name: "",
    last_name: "",
    email: "",
    contact_number: 0,
    speciality: "",
    veterinarian_address: "",
    appointment_fees: 0,
    veterinarian_image: "",
    clinic_name: "",
    availability_timing: "",
  };

  const [VetDoctor, setVetDoctor] = useState<VetDoctor>(initialVetDoctorState);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  // State for availability days and times
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isModalOpen && !editingVetDoctor) {
      setVetDoctor(initialVetDoctorState);
      setSelectedDays([]);
      setStartTime("");
      setEndTime("");
      setImagePreview(null);
    } else if (editingVetDoctor) {
      setVetDoctor(editingVetDoctor);
      setImagePreview(editingVetDoctor.veterinary_image_url || noUserImage.src);
      // Set availability days and times based on the existing data
      const [days, timeRange] = editingVetDoctor.availability_timing!.split(" to ");
      if (days) {
        setSelectedDays(days.split(", "));
      }
      if (timeRange) {
        const [start, end] = timeRange.split(" to ");
        setStartTime(start);
        setEndTime(end);
      }
    }
    return ()=>{
      setVetDoctor(initialVetDoctorState);
    }
  }, [isModalOpen, editingVetDoctor]);
  

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    if (file && file.size > 5 * 1024 * 1024) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        veterinarian_image: "Image size should not exceed 5MB."
      }));
      setImageFile(null);
      setImagePreview(null);
      return;
    }
    setImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
    setErrors((prevErrors) => ({ ...prevErrors, veterinarian_image: "" }));
    setVetDoctor((prevVet) => ({ ...prevVet, veterinarian_image: file }));
  };
  

  const handleDayChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const day = event.target.value;
    setSelectedDays(prevDays =>
      prevDays.includes(day)
        ? prevDays.filter(d => d !== day)
        : [...prevDays, day]
    );
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    if (!VetDoctor.first_name) {
      newErrors.first_name = "First Name is required.";
      isValid = false;
    }
    if (!VetDoctor.last_name) {
      newErrors.last_name = "Last Name is required.";
      isValid = false;
    }
    if (!/^(.+@.+\..+)$/.test(VetDoctor.email)) {
      newErrors.email = "Please enter a valid email address.";
      isValid = false;
    }
    if (!/^\d{10,11}$/.test(VetDoctor.contact_number.toString())) {
      newErrors.contact_number = "Contact number must be 10 or 11 digits.";
      isValid = false;
    }
    if (VetDoctor.appointment_fees <= 0) {
      newErrors.appointment_fees = "Appointment Fees must be a positive number.";
      isValid = false;
    }
    if (!VetDoctor.speciality) {
      newErrors.speciality = "Speciality is required.";
      isValid = false;
    }
    if (!VetDoctor.veterinarian_address) {
      newErrors.veterinarian_address = "Clinic Location is required.";
      isValid = false;
    }
    if (selectedDays.length === 0) {
      newErrors.availability_timing = "At least one day must be selected.";
      isValid = false;
    }
    if (!startTime || !endTime) {
      newErrors.availability_timing = "Both start and end times must be provided.";
      isValid = false;
    }

    
    setErrors(newErrors);
    return isValid;
  };


  const addOrUpdateVetDoctorRecord = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    
  if (validateForm() && !loading) { 
    setLoading(true); 
      const formData = new FormData();

      // Common fields
      formData.append("first_name", VetDoctor.first_name);
      formData.append("last_name", VetDoctor.last_name);
      formData.append("email", VetDoctor.email);
      formData.append("contact_number", VetDoctor.contact_number.toString());
      formData.append("speciality", VetDoctor.speciality);
      formData.append("veterinarian_address", VetDoctor.veterinarian_address);
      formData.append("appointment_fees", VetDoctor.appointment_fees.toString());
      formData.append("clinic_name", VetDoctor.clinic_name);

      // Availability timing
      const days = selectedDays.join(", ");
      const timing = `${days} ${startTime} to ${endTime}`;
      if(!editingVetDoctor){
        formData.append("availability_timing", timing)
        VetDoctor.availability_timing = timing;
      }
      

      // Append veterinarian image if present
      if (imageFile) {
        formData.append("veterinarian_image", imageFile);
      }
      try {

        const url = editingVetDoctor
          ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-doctor/doctor/${VetDoctor.veterinarianID}/`
          : `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-doctor/`;
        const method = editingVetDoctor ? "PUT" : "POST";

        const response = await fetch(url, {
          method: method,
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          if (editingVetDoctor) {
            toast.dismiss();
            toast.success("VetDoctor data is updated");
            editVetDoctor(data);
            
          } else {
            toast.dismiss();
            toast.success("VetDoctor data is added");
            addVetDoctor(data);
            
          }
          setTimeout(() => {
            setIsModalOpen(false);
            setLoading(false);
          }, 3000); // Delay of 3 seconds
        } else {
          toast.dismiss();

          toast.error("Error submitting form: Please try again: "+response.status);
        }
      } catch (error) {
        toast.dismiss();
        toast.error("Error submitting form: Check your internet connection");
      }
    }
  };

  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w  p-6 mt-2 mb-2">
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
          {editingVetDoctor ? "Edit VetDoctor" : "Add New VetDoctor"}
        </h2>

        <form onSubmit={addOrUpdateVetDoctorRecord} className="space-y-4" encType="multipart/form-data">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-4 sm:gap-x-4 ">
            {/* Existing Fields */}
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="first_name"
              >
                First Name
              </label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={VetDoctor.first_name}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, first_name: event.target.value })
                }
                className="w-full p-2 border rounded"
                placeholder="e.g,. Asad"
              />
              {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="last_name"
              >
                Last Name
              </label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={VetDoctor.last_name}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, last_name: event.target.value })
                }
                className="w-full p-2 border rounded"
                placeholder="e.g,. Khan"
              />
              {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="email"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={VetDoctor.email}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, email: event.target.value })
                }
                className="w-full p-2 border rounded"
                placeholder="e.g,. abc@gmail.com"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="contact_number"
              >
                Contact Number
              </label>
              <input
                type="text"
                id="contact_number"
                name="contact_number"
                value={VetDoctor.contact_number}
                onChange={(event) =>
                  setVetDoctor({
                    ...VetDoctor,
                    contact_number: Number(event.target.value),
                  })
                }
                className="w-full p-2 border rounded"
                placeholder="03120777989"
              />
              {errors.contact_number && <p className="text-red-500 text-xs mt-1">{errors.contact_number}</p>}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="speciality"
              >
                Speciality
              </label>
              <input
                type="text"
                id="speciality"
                name="speciality"
                value={VetDoctor.speciality}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, speciality: event.target.value })
                }
                className="w-full p-2 border rounded"
                placeholder="e.g,. Gynacologists"
              />
              {errors.speciality && <p className="text-red-500 text-xs mt-1">{errors.speciality}</p>}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="clinic_name"
              >
                Clinic Name
              </label>
              <input
                type="text"
                id="clinic_name"
                name="clinic_name"
                value={VetDoctor.clinic_name}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, clinic_name: event.target.value })
                }
                className="w-full p-2 border rounded"
                placeholder="e.g,. Vet Clinic"
              />
              {errors.clinic_name && <p className="text-red-500 text-xs mt-1">{errors.clinic_name}</p>}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="veterinarian_address"
              >
                Clinic Location
              </label>
              <input
                type="text"
                id="veterinarian_address"
                name="veterinarian_address"
                value={VetDoctor.veterinarian_address}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, veterinarian_address: event.target.value })
                }
                className="w-full p-2 border rounded"
                placeholder="e.g,. Chak Shehzad Islamabad"
              />
              {errors.veterinarian_address && <p className="text-red-500 text-xs mt-1">{errors.veterinarian_address}</p>}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="appointment_fees"
              >
                Appointment Fees
              </label>
              <input
                type="number"
                id="appointment_fees"
                name="appointment_fees"
                value={VetDoctor.appointment_fees}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, appointment_fees: Number(event.target.value) })
                }
                className="w-full p-2 border rounded"
                placeholder="100"
              />
              {errors.appointment_fees && <p className="text-red-500 text-xs mt-1">{errors.appointment_fees}</p>}
            </div>
            
          </div>

          {/* Availability Timing */}
          <div className="mt-4">
            <label className="block text-gray-700 font-bold mb-2">Availability Timing</label>
            <div className="flex flex-col space-y-2">
              <div>
                <label className="block text-gray-600">Days</label>
                <div className="flex flex-wrap">
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => (
                    <label key={day} className="mr-4">
                      <input
                        type="checkbox"
                        value={day}
                        checked={selectedDays.includes(day)}
                        onChange={handleDayChange}
                        className="mr-2"
                      />
                      {day}
                    </label>
                  ))}
                </div>
                {errors.availability_timing && <p className="text-red-500 text-xs mt-1">{errors.availability_timing}</p>}
              </div>
              <div>
                <label className="block text-gray-600">Time Range</label>
                <div className="flex space-x-2">
                  <input
                    type="time"
                    value={startTime}
                    onChange={(event) => setStartTime(event.target.value)}
                    className="w-full p-2 border rounded"
                    
                  />
                  <span className="text-gray-600">to</span>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(event) => setEndTime(event.target.value)}
                    className="w-full p-2 border rounded"
                  
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div className="mt-4">
            <label
              className="block text-gray-700 font-bold mb-2"
              htmlFor="veterinarian_image"
            >
              Upload Image
            </label>
            <input
              type="file"
              id="veterinarian_image"
              name="veterinarian_image"
              accept="image/*"
              onChange={handleImageUpload}
              className="w-full border rounded p-2"
            />
             {errors.veterinarian_image && <p className="text-red-500 text-sm mt-1">{errors.veterinarian_image}</p>}
            {imagePreview && (
    <div className="mt-4">
      <img src={imagePreview} alt="Image Preview" className="rounded-md w-32 h-20 object-cover" />
      <p className="text-gray-600 mt-2">{imageFile?.name}</p>
    </div>
  )}
          </div>

          {/* Buttons */}
          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false)
                setErrors({});
              }}
              className="bg-gray-500 text-white py-2 px-4 rounded"
            >
              Cancel
            </button>
            
<button
        type="submit"
        className={`px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={loading} 
      >
              {editingVetDoctor ? "Update" : "Add"} VetDoctor
            </button>
          </div>
        </form>
      </div>
      <Toaster position="top-center"  />
    </div>
  );
};

export default AddVetDoctorModal;
