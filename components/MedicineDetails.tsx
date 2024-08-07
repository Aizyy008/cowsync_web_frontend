// "use client";
// import React from 'react';
// import { Medicine } from '../types/types';

// interface MedicineDetailProps {
//   medicine: Medicine;
//   onClose: () => void;
// }

// const MedicineDetail: React.FC<MedicineDetailProps> = ({ medicine, onClose }) => {
//   return (
//     <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6">
//       <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
//         &larr; Back
//       </button>
//       <img src={medicine.image} alt={medicine.medicineName} className="w-full h-48 object-cover rounded mt-4" />
//       <h2 className="text-2xl font-bold mt-4">{medicine.medicineName}</h2>
//       <p><strong>Composition:</strong> {medicine.composition}</p>
//       <p><strong>Packaging:</strong> {medicine.packaging}</p>
//       <p><strong>Indications / Benefits / Uses:</strong> {medicine.indications}</p>
//       <p>{medicine.description}</p>
//     </div>
//   );
// };

// export default MedicineDetail;
