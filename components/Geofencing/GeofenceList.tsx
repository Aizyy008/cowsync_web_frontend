import React from "react";
import { FaEdit, FaTrash, FaEye } from "react-icons/fa";

interface Geofence {
  id: number;
  name: string;
  area: number; // Area in your data
  length: string; // Length in your data
  latitude: number;
  longitude: number;
}

interface GeofenceListProps {
  geofences: Geofence[];
  onViewGeofence: (id: number) => void; // Update function name to onViewGeofence
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

const GeofenceList: React.FC<GeofenceListProps> = ({ geofences, onViewGeofence, onEdit, onDelete }) => {
  return (
    <div className="geofence-list p-8 bg-gradient-to-r from-teal-400 to-blue-600 rounded-lg shadow-xl">
      <h3 className="text-white text-3xl font-extrabold mb-6 text-center">Geofenced Area</h3>
      <table className="w-full bg-white rounded-lg shadow-lg border border-gray-300">
        <thead className="bg-gray-900 text-white">
          <tr>
            <th className="py-4 px-6 text-left">Address</th>
            <th className="py-4 px-6 text-left">Area (sq km)</th>
            <th className="py-4 px-6 text-left">Length (km)</th>
            <th className="py-4 px-6 text-left">Latitude</th>
            <th className="py-4 px-6 text-left">Longitude</th>
            <th className="py-4 px-6 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {geofences.map((geofence) => (
            <tr key={geofence.id} className="hover:bg-gray-100 transition-colors">
              <td className="py-4 px-6">{geofence.name}</td>
              <td className="py-4 px-6">{geofence.area}</td>
              <td className="py-4 px-6">{geofence.length}</td>
              <td className="py-4 px-6">{geofence.latitude.toFixed(6)}</td>
              <td className="py-4 px-6">{geofence.longitude.toFixed(6)}</td>
              <td className="py-4 px-6 flex space-x-3">
                {/* View Button */}
                <button
                  onClick={() => onViewGeofence(geofence.id)} // Updated to match the function in the parent
                  className="p-3 rounded-full bg-green-600 text-white hover:bg-green-700 transition-colors shadow-lg"
                  title="View"
                >
                  <FaEye size={18} />
                </button>

                {/* Edit Button */}
                <button
                  onClick={() => onEdit(geofence.id)}
                  className="p-3 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-lg"
                  title="Edit"
                >
                  <FaEdit size={18} />
                </button>

                {/* Delete Button */}
                <button
                  onClick={() => onDelete(geofence.id)}
                  className="p-3 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors shadow-lg"
                  title="Delete"
                >
                  <FaTrash size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default GeofenceList;
