import React, { useState, useEffect } from "react";
import { VetDoctor } from "../../../types/types";

interface AddVetDoctorProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addVetDoctor: (VetDoctor: VetDoctor) => void;
  editVetDoctor: (VetDoctor: VetDoctor) => void;
  editingVetDoctor: VetDoctor | null;
}

const AddVetDoctorModal: React.FC<AddVetDoctorProps> = ({
  isModalOpen,
  setIsModalOpen,
  addVetDoctor,
  editVetDoctor,
  editingVetDoctor,
}) => {
  const initialVetDoctorState: VetDoctor = {
    id: "",
    fullName: "",
    specialty: "",
    email: "",
    phoneNo: null,
    experience: "",
    gender: "",
    status: false,
    image: "",
    city: "",
    cnic: null,
    dateOfRegistration: new Date().toISOString().split("T")[0],
  };

  const [VetDoctor, setVetDoctor] = useState<VetDoctor>(initialVetDoctorState);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (isModalOpen && !editingVetDoctor) {
      setVetDoctor(initialVetDoctorState);
    } else if (editingVetDoctor) {
      const editedVetDoctor: VetDoctor = {
        ...editingVetDoctor,
        phoneNo:
          editingVetDoctor.phoneNo === 0 ? null : editingVetDoctor.phoneNo,
      };
      setVetDoctor(editedVetDoctor);
    }
  }, [isModalOpen, editingVetDoctor]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const newVetDoctor: VetDoctor = {
      ...VetDoctor,
      phoneNo: VetDoctor.phoneNo !== null ? Number(VetDoctor.phoneNo) : null, // Ensure phoneNo is a number or null
      image: imageFile ? URL.createObjectURL(imageFile) : "",
    };

    if (editingVetDoctor) {
      editVetDoctor(newVetDoctor);
    } else {
      addVetDoctor(newVetDoctor);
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
          {editingVetDoctor ? "Edit VetDoctor" : "Add New VetDoctor"}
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
                value={VetDoctor.id}
                readOnly
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="FullName"
              >
                FullName
              </label>
              <input
                type="text"
                id="FullName"
                value={VetDoctor.fullName}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, fullName: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="specialty"
              >
                Specialty
              </label>
              <select
                id="vetSpecialty"
                value={VetDoctor.specialty}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, specialty: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              >
                <option value="">Select Specialty</option>
                <option value="Bovine Medicine">Bovine Medicine</option>
                <option value="Reproductive Health">Reproductive Health</option>
                <option value="Nutrition and Feeding">
                  Nutrition and Feeding
                </option>
                <option value="Herd Health Management">
                  Herd Health Management
                </option>
                <option value="Veterinary Surgery">Veterinary Surgery</option>
              </select>
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="Email"
              >
                Email
              </label>
              <input
                type="text"
                id="Email"
                value={VetDoctor.email}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, email: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="PhoneNo"
              >
                {" "}
                PhoneNo{" "}
              </label>
              <input
                type="number"
                id="PhoneNo"
                value={
                  VetDoctor.phoneNo !== null ? VetDoctor.phoneNo.toString() : ""
                }
                onChange={(event) =>
                  setVetDoctor({
                    ...VetDoctor,
                    phoneNo: Number(event.target.value),
                  })
                }
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="gender"
              >
                Gender
              </label>
              <select
                id="Gender"
                value={VetDoctor.gender}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, gender: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              >
                <option value="">Select your gender</option>
                <option value="Farm Owner">Male</option>
                <option value="Shop Owner">Female</option>
              </select>
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="experience"
              >
                Experience
              </label>
              <input
                type="text"
                id="experience"
                value={VetDoctor.experience}
                onChange={(event) =>
                  setVetDoctor({ ...VetDoctor, experience: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="dateOfRegistration"
              >
                Date of Registration
              </label>
              <input
                type="date"
                id="dateOfRegistration"
                value={VetDoctor.dateOfRegistration}
                onChange={(event) =>
                  setVetDoctor({
                    ...VetDoctor,
                    dateOfRegistration: event.target.value,
                  })
                }
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
                readOnly
              />
            </div>
            <div className="sm:col-span-2">
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="imageFile"
              >
                Upload Image
              </label>
              <input
                type="file"
                id="imageFile"
                accept="image/*"
                onChange={handleImageUpload}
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
              {editingVetDoctor ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVetDoctorModal;
