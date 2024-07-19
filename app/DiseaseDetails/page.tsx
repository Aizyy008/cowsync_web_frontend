"use client";
import React, { useState, useEffect } from 'react';
import DiseaseDetails from '../../components/DiseaseDetails';
import { Disease } from '../../types/types';

const DiseasePage: React.FC = () => {
  const [diseaseData, setDiseaseData] = useState<Disease | null>(null);

  useEffect(() => {
    // Replace this URL with your API endpoint
    fetch('/api/disease')
      .then((response) => response.json())
      .then((data) => setDiseaseData(data));
  }, []);

  if (!diseaseData) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-200 flex items-center justify-center">
      <DiseaseDetails disease={diseaseData} />
    </div>
  );
};

export default DiseasePage;
