import React, { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { User } from "../../../types/types";

interface AddUserModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addUser: (user: User) => void;
  editUser: (user: User) => void;
  editingUser: User | null;
  setEditingUser: React.Dispatch<React.SetStateAction<User | null>>
}

const AddUserModal: React.FC<AddUserModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addUser,
  editUser,
  editingUser,
  setEditingUser
}) => {
  const initialUserState: User = {
    first_name: "",
    last_name: "",
    role: "",
    email: "",
    username: "",
    contact_no: null,
    age: null,
    gender: "",
    password: "",
    confirm_password: "",
    status: false,
    user_image: "",
    id: "",
    date_of_registration: new Date().toISOString().split("T")[0],
  };

  const [user, setUser] = useState<User>(initialUserState);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (isModalOpen && !editingUser) {
      setUser(initialUserState);
      setImageFile(null);
    } else if (editingUser) {
      const editedUser: User = {
        ...editingUser,
        contact_no: editingUser.contact_no === 0 ? null : editingUser.contact_no,
      };
      setUser(editedUser);
    }
    return ()=>{
      setUser(initialUserState);
    }
  }, [isModalOpen, editingUser]);

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    setUser((prevUser) => ({ ...prevUser, user_image: file }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    if (!user.first_name) {
      newErrors.first_name = "First Name is required.";
      isValid = false;
    }
    if (!user.last_name) {
      newErrors.last_name = "Last Name is required.";
      isValid = false;
    }
    if (!user.email) {
      newErrors.email = "Email is required.";
      isValid = false;
    }
    if (!user.password && !editingUser) {
      newErrors.password = "Password is required.";
      isValid = false;
    }
    if (!user.user_image && !editingUser) {
      newErrors.image = "User Image is required.";
      isValid = false;
    }
    if (user.password !== user.confirm_password) {
      newErrors.confirm_password = "Passwords must match.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const addOrUpdateUserRecord = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert("Form data is submitted");
  
    if (validateForm()) {
      const formData = new FormData();
  
      // Common fields
      formData.append("first_name", user.first_name);
      formData.append("last_name", user.last_name);
      formData.append("email", user.email);
      formData.append("username", user.username);
      formData.append("contact_no", user.contact_no ? user.contact_no.toString() : "");
      formData.append("password", user.password || "");
      formData.append("confirm_password", user.confirm_password || "");
      formData.append("is_superuser", user.is_superuser ? "true" : "false");
      formData.append("date_joined", user.date_of_registration);
  
      // Append user image if present
      if (imageFile) {
        formData.append("user_image", imageFile);
      }
  
      // Append fields conditionally for editing user
      if (editingUser) {
        alert("User Role: "+user.role+" User Place Name: "+user.place_name+" User Place Location: "+user.place_location);
        // Append additional fields based on role
        if (user.role === "Farmer" || user.role === "Shop Owner") {
          formData.append("place_name", user.place_name || "");
          formData.append("place_location", user.place_location || "");
        }
        if (user.role === "Shop Owner") {
          alert("Shop Delivery Service: "+user.deliveryService);
          formData.append("deliveryService", user.deliveryService ? "true" : "false");
        }
      }
  
      try {
        alert(editingUser ? "Editing User ID: "+user.id : "Adding User Id: "+user.id);
        const url = editingUser ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/edit-profile/user/${user.id}/`:`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/make-user-as-superuser/`;
        const method = editingUser ? "PUT" : "POST";
  
        const response = await fetch(url, {
          method: method,
          body: formData,
        });
  
        if (response.ok) {
          const data = await response.json();
          if (editingUser) {
            editUser(data);
            alert("User data is updated");
          } else {
            alert("User data is added as admin");
            addUser(data);
          }
          try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-all-users-records/`);
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setUser(data);
            setIsModalOpen(false);
          } catch (error) {
            console.error("Failed to fetch:", error);
          }
          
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
          {editingUser ? "Edit User" : "Add New User"}
        </h2>

        <form onSubmit={addOrUpdateUserRecord} className="space-y-4" encType="multipart/form-data">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="first_name">
                First Name
              </label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={user.first_name}
                onChange={(event) => setUser({ ...user, first_name: event.target.value })}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="last_name">
                Last Name
              </label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={user.last_name}
                onChange={(event) => setUser({ ...user, last_name: event.target.value })}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="username">
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={user.username}
                onChange={(event) => setUser({ ...user, username: event.target.value })}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="email">
                Email
              </label>
              <input
                type="text"
                id="email"
                name="email"
                pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
                title="Please enter a valid email address"
                value={user.email}
                onChange={(event) => setUser({ ...user, email: event.target.value })}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="contact_no">
                Contact No.
              </label>
              <input
                type="tel"
                id="contact_no"
                name="contact_no"
                placeholder="Optional"
                pattern="[0-9]{10}"
                title="10 or 11 digit contact number"
                value={user.contact_no !== null ? user.contact_no.toString() : ""}
                onChange={(event) => setUser({ ...user, contact_no: Number(event.target.value) })}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="password">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                minLength={8}
                title="Password must contain at least 8 characters"
                value={user.password}
                onChange={(event) => setUser({ ...user, password: event.target.value })}
                className="w-full p-2 border rounded"
                required={!editingUser}
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="confirm_password">
                Confirm Password
              </label>
              <input
                type="password"
                id="confirm_password"
                name="confirm_password"
                minLength={8}
                title="Password must same as confirm password"
                value={user.confirm_password}
                onChange={(event) => setUser({ ...user, confirm_password: event.target.value })}
                className="w-full p-2 border rounded"
                required={!editingUser}
              />
            </div>
            {editingUser && (
 <div>
 <label className="block text-gray-700 font-bold mb-2" htmlFor="status">
   Status (Is Admin)
 </label>
 <select
   id="status"
   name="status"
   value={user.status ? "true" : "false"}
   onChange={(event) => setUser({ ...user, status: event.target.value === 'true' })}
   className="w-full p-2 border rounded"
 >
   <option value="true">Yes</option>
   <option value="false">No</option>
 </select>
</div>
)}
              {editingUser && (user.role === "Farmer" || user.role === "Shop Owner") && (
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="place name">
                  Place (Farm/Shop) Name
                </label>
                <input
                  type="text"
                  id="place_name"
                  name="place_name"
                  value={user.place_name}
                  onChange={(event) => setUser({ ...user, place_name: event.target.value })}
                  className="w-full p-2 border rounded"
                />
              </div>
            )}
              {editingUser && (user.role === "Farmer" || user.role === "Shop Owner") && (
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="place name">
                  Place (Farm/Shop) Location
                </label>
                <input
                  type="text"
                  id="place_location"
                  name="place_location"
                  value={user.place_location}
                  onChange={(event) => setUser({ ...user, place_location: event.target.value })}
                  className="w-full p-2 border rounded"
                />
              </div>
            )}
            {editingUser && (user.role === "Shop Owner") && (
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="deliveryService">
                  Delivery Service
                </label>
                <input
                  type="checkbox"
                  id="deliveryService"
                  name="deliveryService"
                  checked={user.deliveryService}
                  onChange={(event) => setUser({ ...user, deliveryService: event.target.checked })}
                  className="w-full p-2 border rounded"
                />
              </div>
            )}
            <div>
              <label className="block text-gray-700 font-bold mb-2" htmlFor="date_of_registration">
                Date of Registration
              </label>
              <input
                type="date"
                id="date_of_registration"
                value={user.date_of_registration}
                onChange={(event) => setUser({ ...user, date_of_registration: event.target.value })}
                className="w-full p-2 border rounded bg-gray-200 cursor-not-allowed"
                readOnly
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="imageFile">
                Upload Image
              </label>
              <input
                type="file"
                id="imageFile"
                name="imageFile"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full p-2 border rounded"
                required={!editingUser}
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
