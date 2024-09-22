import React, { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { User } from "../../../types/types";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import noImage from "../../../assets/no-user-image.png";
import Image from "next/image";

interface AddUserModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addUser: (user: User) => void;
  editUser: (user: User) => void;
  editingUser: User | null;
  setEditingUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AddUserModal: React.FC<AddUserModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addUser,
  editUser,
  editingUser,
  setEditingUser,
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
    place_name: "",
    place_location: "",
    user_image: "",
    id: "",
    date_of_registration: new Date().toISOString().split("T")[0],
  };

  const [user, setUser] = useState<User>(initialUserState);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isModalOpen && !editingUser) {
      setUser(initialUserState);
      setImageFile(null);
      setImagePreview(null);
    } else if (editingUser) {
      setImagePreview(editingUser.user_image_url || noImage.src);
      const editedUser: User = {
        ...editingUser,
        contact_no:
          editingUser.contact_no === 0 ? null : editingUser.contact_no,
      };
      setUser(editedUser);
    }
    return () => {
      setUser(initialUserState);
    };
  }, [isModalOpen, editingUser]);

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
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
    setUser((prevUser) => ({ ...prevUser, user_image: file }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    // Validate first name
    if (!/^[A-Za-z\s]+$/.test(user.first_name)) {
      newErrors.first_name = "First Name must contain only alphabets";
      isValid = false;
    } else if (user.first_name.length > 20) {
      newErrors.first_name = "First Name cannot exceed 20 characters.";
      isValid = false;
    }

    // Validate last name
    if (!/^[A-Za-z\s]+$/.test(user.last_name)) {
      newErrors.last_name = "Last Name must contain only alphabets";
      isValid = false;
    } else if (user.last_name.length > 15) {
      newErrors.last_name = "Last Name cannot exceed 15 characters.";
      isValid = false;
    }

    // Validate contact number
    if (user.contact_no && !/^\d{10,11}$/.test(user.contact_no.toString())) {
      newErrors.contact_no =
        "Contact number must contain exactly 10-11 digits.";
      isValid = false;
    }

    if (!user.contact_no && !editingUser) {
      newErrors.contact_no = "Contact number is required.";
      isValid = false;
    }
    if (!user.contact_no && editingUser) {
      newErrors.contact_no = "Contact number is required";
      isValid = false;
    }
    // Validate username
    if (!user.username && !editingUser) {
      newErrors.username = "Username is required.";
      isValid = false;
    }
    if (!user.username && editingUser) {
      newErrors.username = "Username is required.";
      isValid = false;
    }

    // Validate email
    if (
      user.email &&
      !/^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
        user.email
      )
    ) {
      newErrors.email =
        "Email must start with an alphabet and include '@' and a valid domain.";
      isValid = false;
    }
    if (!user.email && !editingUser) {
      newErrors.email = "Email is required.";
      isValid = false;
    }
    if (!user.email && editingUser) {
      newErrors.email = "Email is required.";
      isValid = false;
    }

    // Validate passwords
    const passwordPattern =
      /^(?=.*[A-Za-z]{4,})(?=.*\d{3,})(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    if (!user.password && !editingUser) {
      newErrors.password = "Password is required.";
      isValid = false;
    }
    if (!user.password && editingUser) {
      newErrors.password = "Password is required.";
      isValid = false;
    }
    if (!user.confirm_password && !editingUser) {
      newErrors.confirm_password = "Confirm Password is required.";
      isValid = false;
    }
    if (!user.confirm_password && editingUser) {
      newErrors.confirm_password = "Confirm Password is required.";
      isValid = false;
    }
    if (user.password && !passwordPattern.test(user.password)) {
      newErrors.password =
        "Password must have at least 4 letters, 3 digits, 1 special character, and be at least 8 characters long.";
      isValid = false;
    }
    if (user.password !== user.confirm_password) {
      newErrors.confirm_password = "Passwords do not match.";
      isValid = false;
    }

    if (user.role === "Farmer" || user.role === "Shop Owner") {
      //Validate place name and location
      if (!user.place_name && editingUser) {
        newErrors.place_name = "Place name is required.";
        isValid = false;
      }
      if (!user.place_name && !editingUser) {
        newErrors.place_name = "Place name is required.";
        isValid = false;
      }
      if (!user.place_location && !editingUser) {
        newErrors.place_location = "Place location is required.";
        isValid = false;
      }
      if (!user.place_location && editingUser) {
        newErrors.place_location = "Place location is required.";
        isValid = false;
      }
    }

    // Validate image file size
    if (imageFile && imageFile.size > 5 * 1024 * 1024) {
      newErrors.image = "Image size must be less than 5 MB.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    const name = e.target.name;
    setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
  };

  const addOrUpdateUserRecord = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateForm() && !loading) {
      setLoading(true);
      const formData = new FormData();

      // Common fields
      formData.append("first_name", user.first_name);
      formData.append("last_name", user.last_name);
      formData.append("email", user.email);
      formData.append("username", user.username);
      formData.append(
        "contact_no",
        user.contact_no ? user.contact_no.toString() : ""
      );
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
        // Append additional fields based on role
        if (user.role === "Farmer" || user.role === "Shop Owner") {
          formData.append("place_name", user.place_name || "");
          formData.append("place_location", user.place_location || "");
        }
        if (user.role === "Shop Owner") {
          formData.append(
            "deliveryService",
            user.deliveryService ? "true" : "false"
          );
        }
      }

      try {
        const url = editingUser
          ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/edit-profile/user/${user.id}/`
          : `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/make-user-as-superuser/`;
        const method = editingUser ? "PUT" : "POST";

        const response = await fetch(url, {
          method: method,
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          if (editingUser) {
            toast.success("User data is updated");
            editUser(data);
            try {
              const response = await fetch(
                `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-all-users-records/`
              );
              if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
              }
              const data = await response.json();
              setUser(data);
              setTimeout(() => {
                setIsModalOpen(false);
                setLoading(false);
              }, 3000); // Delay of 3 seconds
            } catch (error) {
              toast.error(
                "Failed to fetch user records. Please check your internet connection"
              );
            }
          } else {
            toast.success("User data is added as admin");
            addUser(data);
            try {
              const response = await fetch(
                `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-all-users-records/`
              );
              if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
              }
              const data = await response.json();
              setUser(data);
              setIsModalOpen(false);
            } catch (error) {
              toast.error(
                "Failed to fetch user records. Please check your internet connection"
              );
            }
          }
        } else {
          toast.error("Form submission error. Please try again later");
        }
      } catch (error) {
        toast.error(
          "Error submitting form. . Please check your internet connection"
        );
      }
    }
  };

  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
      <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w  p-6 mt-2 mb-2">
        <h2 className="text-2xl text-center font-bold mb-4">
          {editingUser ? "Edit User" : "Add New User"}
        </h2>

        <form
          onSubmit={addOrUpdateUserRecord}
          className="space-y-4"
          encType="multipart/form-data"
        >
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-4 sm:gap-x-4 ">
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
                placeholder="e.g,. Asad"
                onChange={(event) => {
                  const value = event.target.value;
                  const valid = /^[A-Za-z\s]*$/.test(value); // Allow alphabets and spaces
                  if (valid && value.length <= 20) {
                    setUser({ ...user, first_name: value });
                    setErrors({ ...errors, first_name: "" });
                  } else if (value.length > 20) {
                    setErrors({
                      ...errors,
                      first_name: "First Name can be up to 20 characters long",
                    });
                  } else {
                    setErrors({
                      ...errors,
                      first_name: "Only alphabets are allowed",
                    });
                  }
                }}
                onFocus={handleFocus}
                className="w-full p-2 border rounded"
              />
              {errors.first_name && (
                <p className="text-red-500 text-sm">{errors.first_name}</p>
              )}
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
                placeholder="e.g,. Khan"
                value={user.last_name}
                onChange={(event) => {
                  const value = event.target.value;
                  const valid = /^[A-Za-z\s]*$/.test(value); // Allow alphabets and spaces
                  if (valid && value.length <= 15) {
                    setUser({ ...user, last_name: value });
                    setErrors({ ...errors, last_name: "" });
                  } else if (value.length > 15) {
                    setErrors({
                      ...errors,
                      last_name: "Last Name can be up to 15 characters long",
                    });
                  } else {
                    setErrors({
                      ...errors,
                      last_name: "Only alphabets and spaces are allowed",
                    });
                  }
                }}
                onFocus={handleFocus}
                className="w-full p-2 border rounded"
              />
              {errors.last_name && (
                <p className="text-red-500 text-sm">{errors.last_name}</p>
              )}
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
                placeholder="e.g,. asad121"
                value={user.username}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value.length <= 15) {
                    setUser({ ...user, username: value });
                    setErrors({ ...errors, username: "" });
                  } else {
                    setErrors({
                      ...errors,
                      username: "Username can be up to 15 characters long",
                    });
                  }
                }}
                onFocus={handleFocus}
                className="w-full p-2 border rounded"
                max={10}
                minLength={5}
              />
              {errors.username && (
                <p className="text-red-500 text-sm">{errors.username}</p>
              )}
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
                maxLength={25}
                pattern="^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"
                title="Please enter a valid email address"
                placeholder="e.g., abc@gmail.com"
                value={user.email}
                onChange={(event) => {
                  const value = event.target.value;

                  // Update the user state with the new email value
                  setUser({ ...user, email: value });

                  // Validate email format after setting the value
                  const valid =
                    /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
                      value
                    );
                  if (!valid && value.length > 0) {
                    setErrors({
                      ...errors,
                      email: "Email must be a valid email address",
                    });
                  } else {
                    setErrors({ ...errors, email: "" });
                  }
                }}
                onFocus={handleFocus}
                className="w-full p-2 border rounded"
              />
              {errors.email && (
                <p className="text-red-500 text-sm tracking-tight">
                  {errors.email}
                </p>
              )}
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
                placeholder="e.g,. 123@abc2"
                onChange={(event) => {
                  const value = event.target.value;
                  setUser({ ...user, password: value });
                  if (
                    value.length > 0 &&
                    !/^(?=.*[A-Za-z]{4,})(?=.*\d{3,})(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/.test(
                      value
                    )
                  ) {
                    setErrors({
                      ...errors,
                      password:
                        "Password must have 4 letters, 3 digits, 1 special character",
                    });
                  } else {
                    setErrors({ ...errors, password: "" });
                  }
                }}
                onFocus={handleFocus}
                className="w-full p-2 border rounded "
              />
              {errors.password && (
                <p className="text-red-500 text-xs tracking-tigher">
                  {errors.password}
                </p>
              )}
            </div>
            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="confirm_password"
              >
                Confirm Password
              </label>
              <input
                type="password"
                id="confirm_password"
                name="confirm_password"
                minLength={8}
                title="Password must same as confirm password"
                value={user.confirm_password}
                placeholder="e.g,. 123@abc2"
                onChange={(event) => {
                  const value = event.target.value;
                  setUser({ ...user, confirm_password: value });
                  if (value.length > 0 && value !== user.password) {
                    setErrors({
                      ...errors,
                      confirm_password: "Passwords do not match.",
                    });
                  } else {
                    setErrors({ ...errors, confirm_password: "" });
                  }
                }}
                onFocus={handleFocus}
                className="w-full p-2 border rounded"
              />
              {errors.confirm_password && (
                <p className="text-red-500 text-sm">
                  {errors.confirm_password}
                </p>
              )}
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
                placeholder="3120777989"
                value={user.contact_no !== null ? user.contact_no : ""}
                onChange={(event) => {
                  const value = event.target.value;

                  // Only allow digits and ensure length is <= 15
                  if (/^\d*$/.test(value) && value.length <= 15) {
                    const contactNoValue =
                      value === "" ? null : parseInt(value, 10);
                    setUser({ ...user, contact_no: contactNoValue });
                    setErrors({ ...errors, contact_no: "" });
                  } else if (value.length > 15) {
                    setErrors({
                      ...errors,
                      contact_no: "Contact number cannot exceed 15 digits.",
                    });
                  } else {
                    setErrors({
                      ...errors,
                      contact_no: "Contact number must contain only digits.",
                    });
                  }
                }}
                onFocus={handleFocus}
                className="w-full p-2 border rounded"
              />
              {errors.contact_no && (
                <p className="text-red-500 text-sm">{errors.contact_no}</p>
              )}
            </div>

            {editingUser && (
              <div>
                <label
                  className="block text-gray-700 font-bold mb-2"
                  htmlFor="status"
                >
                  Status (Is Admin)
                </label>
                <select
                  id="status"
                  name="status"
                  value={user.status ? "true" : "false"}
                  onChange={(event) =>
                    setUser({ ...user, status: event.target.value === "true" })
                  }
                  className="w-full p-2 border rounded"
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
            )}
            {editingUser &&
              (user.role === "Farmer" || user.role === "Shop Owner") && (
                <div>
                  <label
                    className="block text-gray-700 font-bold mb-2"
                    htmlFor="place_name"
                  >
                    {user.role === "Farmer" ? "Farm Name" : "Shop Name"}
                  </label>
                  <input
                    type="text"
                    id="place_name"
                    name="place_name"
                    value={user.place_name}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (value.length <= 30) {
                        // Handle max length manually
                        setUser({ ...user, place_name: value });

                        // Validation: Allow any character, 5 to 30 characters
                        if (value.length >= 5) {
                          setErrors({ ...errors, place_name: "" });
                        } else {
                          setErrors({
                            ...errors,
                            place_name:
                              "Farm name must be between 5 and 30 characters long.",
                          });
                        }
                      }
                    }}
                    className="w-full p-2 border rounded"
                  />
                  {errors.place_name && (
                    <p className="text-red-500 text-sm">{errors.place_name}</p>
                  )}
                </div>
              )}
            {editingUser &&
              (user.role === "Farmer" || user.role === "Shop Owner") && (
                <div>
                  <label
                    className="block text-gray-700 font-bold mb-2"
                    htmlFor="place name"
                  >
                    {user.role === "Farmer" ? "Farm Location" : "Shop Location"}
                  </label>
                  <input
                    type="text"
                    id="place_location"
                    name="place_location"
                    value={user.place_location}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (value.length <= 40) {
                        // Handle max length manually
                        setUser({ ...user, place_location: value });

                        // Validation: Allow any character, 8 to 40 characters
                        if (value.length >= 8) {
                          setErrors({ ...errors, place_location: "" });
                        } else {
                          setErrors({
                            ...errors,
                            place_location:
                              "Location must be between 8 and 40 characters long.",
                          });
                        }
                      }
                    }}
                    className="w-full p-2 border rounded"
                  />
                  {errors.place_location && (
                    <p className="text-red-500 text-sm">
                      {errors.place_location}
                    </p>
                  )}
                </div>
              )}
            {editingUser && user.role === "Shop Owner" && (
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="deliveryService"
                  name="deliveryService"
                  checked={user.deliveryService}
                  onChange={(event) =>
                    setUser({ ...user, deliveryService: event.target.checked })
                  }
                  className="h-6 w-6 mt-6 border-gray-300 rounded"
                />
                <label
                  className="text-gray-700 mt-6 font-bold"
                  htmlFor="deliveryService"
                >
                  Delivery Service
                </label>
              </div>
            )}

            <div>
              <label
                className="block text-gray-700 font-bold mb-2"
                htmlFor="date_of_registration"
              >
                Date of Registration
              </label>
              <input
                type="date"
                id="date_of_registration"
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
                // required={!editingUser}
              />
              {errors.image && (
                <p className="text-red-500 text-sm">{errors.image}</p>
              )}
              {imagePreview && (
                <div className="mt-4">
                  <img
                    src={imagePreview}
                    alt="Image Preview"
                    className="rounded-md w-32 h-20 object-cover"
                  />
                  <p className="text-gray-600 mt-2">{imageFile?.name}</p>{" "}
                  {/* Display the file name */}
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="submit"
              className={`px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={loading}
            >
              {editingUser ? "Update" : "Add"}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setErrors({});
              }}
              className="bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
      {/* <ToastContainer position="top-center" autoClose={2000} /> */}
    </div>
  );
};

export default AddUserModal;
