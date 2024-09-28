"use client";
import React, { useState, useEffect, ChangeEvent } from "react";
import ReactPlayer from 'react-player';
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { motion } from "framer-motion";
import MedicineImage from "../../assets/no-medicine.jpeg";
import { useRouter, useSearchParams } from 'next/navigation';
import Image from "next/image";
import { SelectChangeEvent } from "@mui/material";


type Severity = 'L' | 'M' | 'H'; // Define severities
type Disease = 'LSD' | 'MS' | 'FMD'; // Define diseases

interface PreventionInfo {
  [key: string]: {
    [key: string]: {
      tips: string[];
      videoUrl: string;
    };
  };
}
// Define DISEASE_OPTIONS and SEVERITY_OPTIONS
const DISEASE_OPTIONS = [
  { value: 'LSD', label: 'Lumpy Skin Disease' },
  { value: 'MS', label: 'Mastitis' },
  { value: 'FMD', label: 'Foot and Mouth Disease' }
];

const SEVERITY_OPTIONS = [
  { value: 'L', label: 'Low' },
  { value: 'M', label: 'Medium' },
  { value: 'H', label: 'High' }
];

const PREVENTION_INFO: PreventionInfo = {
  LSD: {
    L: {
      tips: [
        "Vaccination: Regular vaccination with LSD vaccines is crucial to prevent outbreaks.",
        "Vector Control: Use insect repellents and control fly populations to reduce the risk of transmission."
      ],
      videoUrl: "https://www.youtube.com/watch?v=by1s8u7EWgQ&t=5s"
    },
    M: {
      tips: [
        "Good Hygiene: Maintain clean and dry living conditions for the cattle.",
        "Quarantine: Isolate new or sick animals from the rest of the herd to prevent the spread of the disease."
      ],
      videoUrl: "https://www.youtube.com/watch?v=7BoP92zul7U"
    },
    H: {
      tips: ["Proper Nutrition: Provide a balanced diet to boost the immune system of the cattle."],
      videoUrl: "https://www.youtube.com/watch?v=Bgc7aKWYKKs"
    }
  },
  FMD: {
    L: {
      tips: [
        "Vaccination: Regular vaccination with FMD vaccines is essential to control the disease.",
      ],
      videoUrl: "https://www.youtube.com/watch?v=3-1HSHpriG0"
    },
    M: {
      tips: [
        "Biosecurity Measures: Implement strict biosecurity measures, including quarantine and movement restrictions."
      ],
      videoUrl: "https://www.youtube.com/watch?v=Q4wgY0zgMNI"
    },
    H: {
      tips: [
        "Hygiene Practices: Maintain clean and disinfected housing and equipment.",
        "Isolation: Isolate infected animals and avoid contact with other herds to prevent the spread of the disease."
      ],
      videoUrl: "https://www.youtube.com/watch?v=xnKO_rUnijc"
    }
  },
  MS: {
    L: {
      tips: [
        "Proper Milking Hygiene: Ensure clean and sanitized milking equipment and hands."
      ],
      videoUrl: "https://www.youtube.com/watch?v=R_RNJUUHWF4&t=32s"
    },
    M: {
      tips: [
        "Teat Care: Regularly inspect and clean teats. Use teat dips to reduce the risk of infection."
      ],
      videoUrl: "https://www.youtube.com/watch?v=NSG1KKVaeew"
    },
    H: {
      tips: [
        "Prompt Treatment: Early detection and treatment of mastitis cases helps prevent further spread."
      ],
      videoUrl: "https://www.youtube.com/watch?v=EGxJ635zGhY"
    }
  }
};


const DiseasePreventions: React.FC = () => {
  const [diseasePreventions, setDiseasePreventions] = useState<string[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [selectedDisease, setSelectedDisease] = useState<string>("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("");
  const [hasFMD, setHasFMD] = useState<string>('');
  const [fmdSeverity, setFmdSeverity] = useState<string>('');
  const [hasMastitis, setHasMastitis] = useState<string>('');
  const [mastitisSeverity, setMastitisSeverity] = useState<string>('');
  const [preventionTips, setPreventionTips] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState<string>("");

  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {
      
      const hasFMDParam = localStorage.getItem('hasFMD') || '';
      const fmdSeverityParam = localStorage.getItem('fmdSeverity') || '';
      const hasMastitisParam = localStorage.getItem('hasMastitis') || '';
      const mastitisSeverityParam = localStorage.getItem('mastitisSeverity') || '';

      setHasFMD(hasFMDParam);
      setFmdSeverity(fmdSeverityParam);
      setHasMastitis(hasMastitisParam);
      setMastitisSeverity(mastitisSeverityParam);
    }
  }, []);

  useEffect(() => {
    if (hasFMD === 'true') {
      setSelectedDisease('FMD');
      setSelectedSeverity(fmdSeverity || 'L');
    } else if (hasMastitis === 'true') {
      setSelectedDisease('MS');
      setSelectedSeverity(mastitisSeverity || 'L');
    } else {
      setSelectedDisease('');
      setSelectedSeverity('');
    }
  }, [hasFMD, fmdSeverity, hasMastitis, mastitisSeverity]);

  useEffect(() => {
    if (selectedDisease && selectedSeverity) {
      const preventionInfo = PREVENTION_INFO[selectedDisease]?.[selectedSeverity];
      if (preventionInfo) {
        setPreventionTips(preventionInfo.tips);
        setVideoUrl(preventionInfo.videoUrl);
      } else {
        setPreventionTips([]);
        setVideoUrl("");
      }
    }
  }, [selectedDisease, selectedSeverity]);

  useEffect(() => {
    const fetchDiseaseMedicine = async (severity: string) => {
      if (selectedDisease) {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-medicine-for-disease/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ disease_name: selectedDisease, disease_severity: severity })
          });

          if (response.ok) {
            const data = await response.json();
            setMedicines(data);
          }
        } catch (e) {
          console.error("Error fetching medicine information: ", e);
        }
      }
    };

    if (selectedSeverity) {
      fetchDiseaseMedicine(selectedSeverity);
    }
  }, [selectedDisease, selectedSeverity]);

  const handleDiseaseChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = event.target.value;
    setSelectedDisease(selected);
    setDiseasePreventions([]);
    setMedicines([]);
  };
  const handleSeverityChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = event.target.value;
    setSelectedSeverity(selected);
    setDiseasePreventions([]);
    setMedicines([]);
  };

  useEffect(() => {
    if (hasFMD === 'true') {
      setSelectedDisease('FMD');
      setSelectedSeverity(fmdSeverity || 'L');
    } else if (hasMastitis === 'true') {
      setSelectedDisease('MS');
      setSelectedSeverity(mastitisSeverity || 'L');
    } else {
      setSelectedDisease('');
      setSelectedSeverity('');
    }
  }, [hasFMD, fmdSeverity, hasMastitis, mastitisSeverity]);
  
  

  return (
    <div className="bg-gradient-to-b from-gray-50 to-blue-100 min-h-screen ">

      <div className="flex">
        {/* Sidebar */}
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className="flex flex-col w-full">
          <Header pageName="Preventive Health Care" />
<div className=" mx-5">
          {/* Disease Prevention Form */}
          <motion.div
            className="p-8 bg-white rounded-xl shadow-lg mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <h5 className="text-4xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-blue-500 to-purple-600">
              Select Disease and Severity
            </h5>

            {/* Form Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
              <div>
                <label className="block text-lg font-medium mb-2">Select Disease:</label>
                <select
                  className="w-full border border-gray-300 rounded-md p-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={selectedDisease}
                  onChange={handleDiseaseChange}
                >
                  <option value="" disabled>--Select Disease--</option>
                  {DISEASE_OPTIONS.map((disease) => (
                    <option key={disease.value} value={disease.value}>
                      {disease.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-lg font-medium mb-2">Select Severity:</label>
                <select
                  className="w-full border border-gray-300 rounded-md p-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={selectedSeverity}
                  onChange={handleSeverityChange}
                >
                  <option value="" disabled>--Select Severity--</option>
                  {SEVERITY_OPTIONS.map((severity) => (
                    <option key={severity.value} value={severity.value}>
                      {severity.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>

          {/* Disease Information and Cards */}
          {selectedDisease && selectedSeverity && (
            <motion.div
              className="  flex flex-row items-center space-x-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              {/* First Card - Disease Information */}
              <motion.div
                className=" w-[670px] h-[250px] bg-gradient-to-br from-purple-400 to-blue-500 text-white rounded-lg shadow-xl p-6 hover:scale-105 transition-transform flex flex-col items-center space-y-4"
                whileHover={{ scale: 1.05 }}
              >
                <h6 className="text-xl font-semibold">
                  {DISEASE_OPTIONS.find((d) => d.value === selectedDisease)?.label} - Severity:{" "}
                  {SEVERITY_OPTIONS.find((s) => s.value === selectedSeverity)?.label}
                </h6>
                <ul className="mt-4 space-y-2 text-sm">
                  {preventionTips.length > 0 ? (
                    preventionTips.map((prevention, index) => (
                      <li key={index} className="text-white">
                        {prevention}
                      </li>
                    ))
                  ) : (
                    <li>No prevention details available.</li>
                  )}
                </ul>
              </motion.div>

              {/* Video Card */}
              <motion.div
                className="bg-white h-auto w-[450px] rounded-lg shadow-xl p-6 hover:scale-105 transition-transform"
                whileHover={{ scale: 1.05 }}
              >
                <ReactPlayer
                  url={videoUrl}
                  controls
                  width="400px"
                  height="200px"
                  className="rounded-lg"
                />
              </motion.div>

            </motion.div>
          )}

          {/* Medicines Section - Scrollable */}
          <div className="mt-8">
            <h6 className="text-4xl font-semibold mb-4 text-center text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-blue-500 to-purple-600">Medicines</h6>
            <div className="flex overflow-x-auto gap-4 pb-4">
              {medicines.length ? (
                medicines.map((medicine, index) => (
                  <motion.div
                    key={index}
                    className="w-[334px] p-4 bg-white rounded-lg shadow-lg hover:shadow-2xl transform transition duration-300 hover:scale-105"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className="mb-4 flex justify-center content-center">
                      <img
                        src={medicine.medicine_image_url || MedicineImage}
                        alt={medicine.medicine_name}
                        className="w-24 h-24 object-cover rounded-md "
                      />
                    </div>
                    <div >
                    <div className="flex items-start mb-2">
                      <p className="text-sm font-bold mr-1">Medicine Name:</p>
                      <p className="text-sm">{medicine.medicine_name}</p>
                    </div>
                    <div className="flex items-start mb-2">
                      <p className="text-sm font-bold mr-1">Composition:</p>
                      <p className="text-sm">{medicine.medicine_composition}</p>
                    </div>
                    <div className="flex items-start mb-2">
                      <p className="text-sm font-bold mr-1">Dosage:</p>
                      <p className="text-sm">{medicine.in_taking_instructions}</p>
                    </div>
                    <div className="flex items-start mb-2">
                      <p className="text-sm font-bold mr-1">Benefits:</p>
                      <p className="text-sm">{medicine.medicine_benefits}</p>
                    </div>
                    <div className="flex items-start mb-2">
                      <p className="text-sm font-bold mr-1">Description:</p>
                      <p className="text-sm">{medicine.medicine_description}</p>
                    </div>
                  </div>
                  </motion.div>
                ))
              ) : (
                <div className="flex justify-center items-center w-full">
                <p className="text-sm text-gray-500">No medicines available.</p>
              </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default DiseasePreventions;