import React from "react";
import { FaEye, FaEdit, FaTrash, FaSave } from "react-icons/fa";

interface GeofenceListProps {
  geofences: any[];
  onViewGeofence: (geofence: any) => void;
  onEditGeofence: (geofence: any) => void;
  onDeleteGeofence: (id: number) => void;
  onSaveGeofence: (id: number) => void;
  onCancelEdit: () => void;
  selectedGeofenceId: number | null;
  calculateArea: (path: google.maps.LatLngLiteral[]) => string;
  calculateLength: (path: google.maps.LatLngLiteral[]) => string;
}

const GeofenceList: React.FC<GeofenceListProps> = ({
  geofences,
  onViewGeofence,
  onEditGeofence,
  onDeleteGeofence,
  onSaveGeofence,
  onCancelEdit,
  selectedGeofenceId,
  calculateArea,
  calculateLength,
}) => {
  return (
    <div className="mt-6 w-full">
      <h3 className="text-3xl font-bold text-gray-800 mb-6">List of Geofences</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white shadow-lg rounded-lg overflow-hidden">
          <thead>
            <tr className="bg-gray-800 text-white uppercase text-sm leading-normal">
              <th className="py-4 px-6 text-left">Name</th>
              <th className="py-4 px-6 text-left">Area (sq km)</th>
              <th className="py-4 px-6 text-left">Length (km)</th>
              <th className="py-4 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-700 text-sm font-medium">
            {geofences.map((geofence) => (
              <tr
                key={geofence.id}
                className={`border-b border-gray-200 hover:bg-gray-100 transition-all duration-300 ${
                  selectedGeofenceId === geofence.id ? "bg-yellow-100" : ""
                }`}
              >
                <td className="py-4 px-6 text-left whitespace-nowrap">
                  {geofence.name}
                </td>
                <td className="py-4 px-6 text-left">
                  {calculateArea(geofence.area)}
                </td>
                <td className="py-4 px-6 text-left">
                  {calculateLength(geofence.area)}
                </td>
                <td className="py-4 px-6 text-center">
                  <div className="flex justify-center space-x-4">
                    {selectedGeofenceId === geofence.id ? (
                      <>
                        <button
                          className="text-green-600 hover:text-green-800 transition-colors transform hover:scale-110"
                          onClick={() => onSaveGeofence(geofence.id)}
                        >
                          <FaSave />
                        </button>
                        <button
                          className="text-gray-500 hover:text-gray-700 transition-colors transform hover:scale-110"
                          onClick={onCancelEdit}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="text-blue-600 hover:text-blue-800 transition-colors transform hover:scale-110"
                          onClick={() => onViewGeofence(geofence)}
                        >
                          <FaEye />
                        </button>
                        <button
                          className="text-yellow-500 hover:text-yellow-700 transition-colors transform hover:scale-110"
                          onClick={() => onEditGeofence(geofence)}
                        >
                          <FaEdit />
                        </button>
                        <button
                          className="text-red-600 hover:text-red-800 transition-colors transform hover:scale-110"
                          onClick={() => onDeleteGeofence(geofence.id)}
                        >
                          <FaTrash />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {geofences.length === 0 && (
              <tr>
                <td colSpan={4} className="py-4 px-6 text-center text-gray-500">
                  No geofences available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GeofenceList;
