import React, { useState, useEffect, useMemo, useCallback, FormEvent } from 'react';
import { Cow } from '../../types/types';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // Import the CSS for react-toastify

interface AddCowModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  addCow: (cow: Cow) => void;
  editCow: (cow: Cow) => void;
  editingCow: Cow | null;
  setEditingCow: React.Dispatch<React.SetStateAction<Cow | null>>;
}

const AddCowModal: React.FC<AddCowModalProps> = ({
  isModalOpen,
  setIsModalOpen,
  addCow,
  editCow,
  editingCow,
  setEditingCow
}) => {
  const initialCowState: Cow = useMemo(() => ({
    cowID: 0,
    breed: '',
    age: 0,
    weight: 0,
    date_of_entry: new Date().toISOString().split('T')[0],
    image: null,
    health_status: "Healthy",
    cow_image_url: "",
    farm: 0
  }), []);

  const [cow, setCow] = useState<Cow>(initialCowState);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (isModalOpen) {
      setErrors({});

      if (editingCow) {
        setImagePreview(editingCow.cow_image_url);
        setCow({
          ...editingCow,
          age: editingCow.age || 0,
          weight: editingCow.weight || 0,
        });
      } else {
        setCow(initialCowState);
        setImageFile(null);
        setImagePreview(null);
      }

      return () => {
        setCow(initialCowState);
        setErrors({});
      };
    }
  }, [editingCow, isModalOpen, initialCowState]);

  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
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
  }, []);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    if (!cow.breed) {
      newErrors.breed = "Breed is required.";
      isValid = false;
    }
    if (cow.age <= 0) {
      newErrors.age = "Age must be greater than 0.";
      isValid = false;
    }
    if (cow.weight <= 0) {
      newErrors.weight = "Weight must be greater than 0.";
      isValid = false;
    }
    if (!imageFile && !editingCow) {
      newErrors.image = "Cow Image is required.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const addOrUpdateCowRecord = async (e: FormEvent<HTMLFormElement>) => {

    e.preventDefault();
    if (validateForm()) {
      const formData = new FormData();

      formData.append("breed", cow.breed);
      const farmId = (typeof window !== "undefined" && localStorage.getItem("farm_id"));

      if (farmId && !editingCow) {
        formData.append("farm", farmId);
        cow.farm = Number(farmId);
      } else {
        console.error("Farmer ID not found in localStorage");
      }

      formData.append("age", cow.age.toString());
      formData.append("weight", cow.weight.toString());
      formData.append("date_of_entry", cow.date_of_entry);
      formData.append("health_status", cow.health_status || "");

      if (imageFile) {
        formData.append("image", imageFile);
      }

      if(typeof window !== "undefined"){
        try {

          const url = editingCow
            ? `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/update-cow-record/${Number(localStorage.getItem("farm_id"))}/cow/${cow.cowID}/`
            : `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/add-cow-record/`;
          const method = editingCow ? "PUT" : "POST";
  
          const response = await fetch(url, {
            method: method,
            body: formData,
          });
  
          if (response.ok) {
            const data = await response.json();
            if (editingCow) {
              toast.success("Cow data is updated");
              editCow(data);
  
            } else {
              toast.success("Cow data is added");
              addCow(data);
  
            }
            // Delay closing the modal and resetting state
            setTimeout(() => {
              setIsModalOpen(false);
            }, 3000); // Delay of 2 seconds
          } else {
            toast.error("Error submitting data");
          }
        } catch (error) {
          toast.error("Server error");
        }
      }
    }
  };

  const clearError = (field: string) => {
    setErrors(prevErrors => ({
      ...prevErrors,
      [field]: ''
    }));
  };

  if (!isModalOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75 transition-opacity">
        <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
          <h2 className="text-2xl font-bold  text-center mb-4">{editingCow ? 'Edit Cow Entry' : 'Add Cow Entry'}</h2>
          <form onSubmit={addOrUpdateCowRecord} className="space-y-4" encType="multipart/form-data">
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="breed">Breed</label>
                <input
                  type="text"
                  id="breed"
                  name="breed"
                  placeholder='e.g., Australian'
                  value={cow.breed}
                  onChange={(e) => {
                    const inputValue = e.target.value;
                    if (inputValue.length <= 15) { // Allow only up to 15 characters
                      setCow({ ...cow, breed: inputValue });
                    }
                  }}
                  onFocus={() => clearError('breed')}
                  pattern="[A-Za-z\s]*" // Pattern to only allow alphabets and spaces
                  title="Breed should only contain letters and spaces."
                  className="w-full p-2 border rounded"
                />

                {errors.breed && <p className="text-red-500 text-sm mt-1">{errors.breed}</p>}
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="age">Age</label>
                <input
                  type="text" // Use type "text" to handle length restrictions
                  id="age"
                  name="age"
                  placeholder='e.g., 3'
                  value={cow.age > 0 ? cow.age.toString() : ''}
                  onChange={(e) => {
                    const inputValue = e.target.value;
                    if (/^\d{0,3}$/.test(inputValue)) { // Allow only up to 3 digits
                      setCow({ ...cow, age: inputValue !== '' ? Number(inputValue) : 0 });
                    }
                  }}
                  onFocus={() => clearError('age')}
                  className="w-full p-2 border rounded"
                />

                {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="weight">Weight (kg)</label>
                <input
                  type="text" // Use type "text" to handle length restrictions
                  id="weight"
                  name="weight"
                  placeholder='e.g., 200'
                  value={cow.weight > 0 ? cow.weight.toString() : ''}
                  onChange={(e) => {
                    const inputValue = e.target.value;
                    if (/^\d{0,3}$/.test(inputValue)) { // Allow only up to 3 digits
                      setCow({ ...cow, weight: inputValue !== '' ? Number(inputValue) : 0 });
                    }
                  }}
                  onFocus={() => clearError('weight')}
                  className="w-full p-2 border rounded"
                />

                {errors.weight && <p className="text-red-500 text-sm mt-1">{errors.weight}</p>}
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="health_status">Health Status</label>
                <select
                  id="health_status"
                  name="health_status"
                  value={cow.health_status}
                  onChange={(e) => setCow({ ...cow, health_status: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="Healthy">Healthy</option>
                  <option value="Unhealthy">Unhealthy</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="date_of_entry">Date of Entry</label>
                <input
                  type="date"
                  id="date_of_entry"
                  name="date_of_entry"
                  value={cow.date_of_entry}
                  onChange={(e) => setCow({ ...cow, date_of_entry: e.target.value })}
                  className="w-full p-2 border rounded"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-gray-700 font-bold mb-2" htmlFor="image">Cow Image</label>
                <input
                  type="file"
                  id="image"
                  name="image"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full p-2 border rounded"
                />
                {errors.image && <p className="text-red-500 text-sm mt-1">{errors.image}</p>}
                {imagePreview && (
                  <div className="mt-2">
                    <img
                      src={imagePreview}
                      alt="Cow"
                      className="w-32 h-32 object-cover rounded"
                      style={{ maxWidth: '100%', height: 'auto' }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                {editingCow ? 'Update Cow' : 'Add Cow'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false)
                  setErrors({});
                }}
                className="ml-2 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
      <ToastContainer position="top-center" autoClose={2000} />
    </>
  );
};

export default AddCowModal;
