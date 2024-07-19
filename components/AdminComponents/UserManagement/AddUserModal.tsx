import React, { useState, useEffect } from "react";
import { User } from "../../../types/types";

interface AddUserModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addUser: (user: User) => void;
  editUser: (user: User) => void;
  editingUser: User | null;
}

const AddUserModal: React.FC<AddUserModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addUser,
  editUser,
  editingUser,
}) => {
  const initialUserState: User = {
    fullName: "",
    role: "",
    email: "",
    phoneNo: null,
    age: null,
    gender: "",
    password: "",
    confirmPassword: "",
    status: false,
    image: "",
    id: "",
    dateOfRegistration: new Date().toISOString().split("T")[0],
  };

  const [user, setUser] = useState<User>(initialUserState);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (isModalOpen && !editingUser) {
      setUser(initialUserState);
    } else if (editingUser) {
      const editedUser: User = {
        ...editingUser,
        phoneNo: editingUser.phoneNo === 0 ? null : editingUser.phoneNo,
      };
      setUser(editedUser);
    }
  }, [isModalOpen, editingUser]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const newUser: User = {
      ...user,
      phoneNo: user.phoneNo !== null ? Number(user.phoneNo) : null, // Ensure phoneNo is a number or null
      image: imageFile ? URL.createObjectURL(imageFile) : "",
    };

    if (editingUser) {
      editUser(newUser);
    } else {
      addUser(newUser);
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
          {editingUser ? "Edit User" : "Add New User"}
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
                value={user.id}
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
                value={user.fullName}
                onChange={(event) =>
                  setUser({ ...user, fullName: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="Role"
              >
                Role
              </label>
              <select
                id="Role"
                value={user.role}
                onChange={(event) =>
                  setUser({ ...user, role: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              >
                <option value="">Select a role</option>
                <option value="Farm Owner">Farm Owner</option>
                <option value="Shop Owner">Shop Owner</option>
                <option value="Customer">Customer</option>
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
                value={user.email}
                onChange={(event) =>
                  setUser({ ...user, email: event.target.value })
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
                value={user.phoneNo !== null ? user.phoneNo.toString() : ""}
                onChange={(event) =>
                  setUser({ ...user, phoneNo: Number(event.target.value) })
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
                value={user.gender}
                onChange={(event) =>
                  setUser({ ...user, gender: event.target.value })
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
                htmlFor="password"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                value={user.password}
                onChange={(event) =>
                  setUser({ ...user, password: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="confirmPassword"
              >
                ConfirmPassword
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={user.confirmPassword}
                onChange={(event) =>
                  setUser({ ...user, confirmPassword: event.target.value })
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
                value={user.dateOfRegistration}
                onChange={(event) =>
                  setUser({ ...user, dateOfRegistration: event.target.value })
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
              {editingUser ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUserModal;
