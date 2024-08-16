'use client';

import React, { useState, useEffect, FormEvent } from "react";
import { VetDoctor } from "../../../types/types";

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
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  // State for availability days and times
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");

  useEffect(() => {
    if (isModalOpen && !editingVetDoctor) {
      setVetDoctor(initialVetDoctorState);
      setSelectedDays([]);
      setStartTime("");
      setEndTime("");
    } else if (editingVetDoctor) {
      setVetDoctor(editingVetDoctor);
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
  

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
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
    if (!VetDoctor.first_name) {
      newErrors.first_name = "First Name is required.";
      isValid = false;
    }
    if (!VetDoctor.last_name) {
      newErrors.last_name = "Last Name is required.";
      isValid = false;
    }
    if (!VetDoctor.speciality) {
      newErrors.speciality = "Speciality is required.";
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

    if (validateForm()) {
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
      }
      

      // Append veterinarian image if present
      if (imageFile) {
        formData.append("veterinarian_image", imageFile);
      }
      alert("First Name: "+VetDoctor.first_name+" \nLast Name: "+VetDoctor.last_name+" \nEmail: "+VetDoctor.email+" \nContact No: "+VetDoctor.contact_number.toString()
      +" \nSpeciality: "+VetDoctor.speciality+" \nClinic Location: "+ VetDoctor.veterinarian_address+" \nAppointment Fees: "+VetDoctor.appointment_fees.toString()+" \nClinic Name:"+VetDoctor.clinic_name
    +" \nAvailability: "+timing+" \nImage: "+imageFile);
      try {
      alert("vet doctor id is: "+VetDoctor.veterinarianID);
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
            editVetDoctor(data);
            alert("VetDoctor data is updated");
          } else {
            addVetDoctor(data);
            alert("VetDoctor data is added");
          }
          setIsModalOpen(false);
        } else {
          console.error("Submit error:", response.statusText);
        }
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    }
  };

  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
        <h2 className="text-2xl font-bold mb-4">
          {editingVetDoctor ? "Edit VetDoctor" : "Add New VetDoctor"}
        </h2>

        <form onSubmit={addOrUpdateVetDoctorRecord} className="space-y-4" encType="multipart/form-data">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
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
                required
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
                required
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
                required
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
                required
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
                required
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
                required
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
                required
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
                required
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
                    required
                  />
                  <span className="text-gray-600">to</span>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(event) => setEndTime(event.target.value)}
                    className="w-full p-2 border rounded"
                    required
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
          </div>

          {/* Buttons */}
          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="bg-gray-500 text-white py-2 px-4 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-500 text-white py-2 px-4 rounded"
            >
              {editingVetDoctor ? "Update" : "Add"} VetDoctor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVetDoctorModal;
