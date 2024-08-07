// "use client";
// import React from 'react';
// import { Medicine } from '../types/types';

// interface MedicineListProps {
//   medicines: Medicine[];
//   onMedicineClick: (medicine: Medicine) => void;
// }

// const MedicineList: React.FC<MedicineListProps> = ({ medicines, onMedicineClick }) => {
//   return (
//     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
//       {medicines.map((medicine) => (
//         <div key={medicine.id} className="bg-white p-4 rounded-lg shadow" onClick={() => onMedicineClick(medicine)}>
//           <img src={medicine.image} alt={medicine.medicineName} className="w-full h-32 object-cover rounded" />
//           <h3 className="mt-2 font-bold">{medicine.medicineName}</h3>
//         </div>
//       ))}
//     </div>
//   );
// };

// export default MedicineList;
