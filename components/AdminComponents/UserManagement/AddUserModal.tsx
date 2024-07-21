import React, { useState, useEffect, FormEvent, ChangeEvent } from "react";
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
    first_name: "",
    last_name:"",
    role: "",
    email: "",
    username:"",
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
    if (!user.password) {
      newErrors.password = "Password is required.";
      isValid = false;
    }
    if(!user.user_image){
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
      // Create a new FormData object to store form data and file
      const formData = new FormData();

      formData.append("first_name", user.first_name.toString());
      formData.append("last_name", user.last_name.toString());
      formData.append("email", user.email.toString());
      formData.append("username", user.username.toString());
      formData.append("contact_no", user.contact_no ? user.contact_no.toString() : "");
      formData.append("password", user.password!.toString());
      formData.append("confirm_password", user.confirm_password!.toString());
      formData.append("date_of_registration", user.date_of_registration.toString());

      alert("form is valided before image");
      
      if (imageFile) {
        formData.append("user_image", imageFile);
      }
      alert("form is valided after image");
      try {
        
        const url =  `http://127.0.0.1:8000/make-user-as-superuser/`;
  
        const method = 'POST';
  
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
          setIsModalOpen(false);
        } else {
          console.error('Submit error:', response.statusText);
        }
      } catch (error) {
        console.error('Error submitting form:', error);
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
                value={user.first_name}
                onChange={(event) =>
                  setUser({ ...user, first_name: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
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
                value={user.last_name}
                onChange={(event) =>
                  setUser({ ...user, last_name: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="username"
              >
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={user.username}
                onChange={(event) =>
                  setUser({ ...user, username: event.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="email"
              >
                Email
              </label>
              <input
                type="text"
                id="email"
                name="email"
                pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
                title="Please enter a valid email address"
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
                htmlFor="contact_no"
              >
                
                Contact No.
              </label>
              <input
                type="tel"
                id="contact_no"
                name="contact_no"
                placeholder="Optional"
                pattern="[0-9]{10}"
                title="10 or 11 digit contact number"
                max={10 || 11}
                value={user.contact_no !== null ? user.contact_no.toString() : ""}
                onChange={(event) =>
                  setUser({ ...user, contact_no: Number(event.target.value) })
                }
                className="w-full p-2 border rounded"
              />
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
                name="password"
                minLength={8}
                title="Password must contain at least 8 characters"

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
                htmlFor="confirm_password"
              >
                ConfirmPassword
              </label>
              <input
                type="password"
                id="confirm_password"
                name="confirm_password"
                minLength={8}
                title="Password must same as confirm password"

                value={user.confirm_password}
                onChange={(event) =>
                  setUser({ ...user, confirm_password: event.target.value })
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
                value={user.date_of_registration}
                onChange={(event) =>
                  setUser({ ...user, date_of_registration: event.target.value })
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
                name="imageFile"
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
