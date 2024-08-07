// "use client";
// import React, { useState, useCallback } from 'react';
// import MedicineList from './MedicineList';
// import MedicineDetail from './MedicineDetails';
// import { Disease, Medicine } from '../types/types';

// interface DiseaseDetailsProps {
//   disease: Disease;
// }

// const DiseaseDetails: React.FC<DiseaseDetailsProps> = ({ disease }) => {
//   const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

//   const handleMedicineClick = useCallback((medicine: Medicine) => {
//     setSelectedMedicine(medicine);
//   }, []);

//   return (
//     <div className="p-4">
//       <div className="bg-gray-100 p-4 rounded-lg">
//         <h2 className="text-xl font-bold">{disease.name}</h2>
//         <p>{disease.details}</p>
//       </div>
//       <MedicineList medicines={disease.medicines} onMedicineClick={handleMedicineClick} />
//       {selectedMedicine && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-75">
//           <MedicineDetail medicine={selectedMedicine} onClose={() => setSelectedMedicine(null)} />
//         </div>
//       )}
//     </div>
//   );
// };

// export default DiseaseDetails;
