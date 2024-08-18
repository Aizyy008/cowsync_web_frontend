"use client";
import React, { useState, useEffect, ChangeEvent } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { styled } from "@mui/material/styles";
import MedicineImage from "../../assets/no-medicine.jpeg"; // Placeholder image

type Severity = 'L' | 'M' | 'H'; // Define severities
type Disease = 'LSD' | 'MS' | 'FMD'; // Define diseases

interface PreventionInfo {
  [key: string]: {
    [key in Severity]: string[];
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
  LSD: { L: ["Vaccination: Regular vaccination with LSD vaccines is crucial to prevent outbreaks.",
      "Vector Control: Use insect repellents and control fly populations to reduce the risk of transmission."], 
      M: ["Good Hygiene: Maintain clean and dry living conditions for the cattle. Regularly clean and disinfect animal pens and equipment.",
      "Quarantine: Isolate new or sick animals from the rest of the herd to prevent the spread of the disease."],
       H: ["Proper Nutrition: Provide a balanced diet to boost the immune system of the cattle."] },
  MS: { L: ["Proper Milking Hygiene: Ensure clean and sanitized milking equipment and hands. Use disinfectants and avoid contaminated water."],
     M: ["Teat Care: Regularly inspect and clean teats. Use teat dips to reduce the risk of infection.",
      "Healthy Housing: Provide well-ventilated and clean bedding to minimize the risk of infection. Regularly clean and replace bedding."], 
     H: [ "Good Nutrition: Provide a balanced diet to maintain overall health and immune function.",
      "Prompt Treatment: Early detection and treatment of mastitis cases help prevent further spread."] },
  FMD: { L: ["Vaccination: Regular vaccination with FMD vaccines is essential to control the disease."], 
    M: [ "Biosecurity Measures: Implement strict biosecurity measures, including quarantine and movement restrictions for new or sick animals."], 
    H: [  "Hygiene Practices: Maintain clean and disinfected housing and equipment. Regularly clean and disinfect footbaths and pens.",
      "Isolation: Isolate infected animals and avoid contact with other herds to prevent the spread of the disease.",
      "Monitoring: Regularly monitor for symptoms and implement early intervention measures to control outbreaks."] },
};



// Styled components
const PreventionCard = styled(Box)(({ theme }) => ({
  padding: '16px',
  borderRadius: '12px',
  border: '1px solid #ddd',
  boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
  backgroundColor: '#f9f9f9',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center'
}));

const MedicineCard = styled(Box)(({ theme }) => ({
  padding: '8px',
  borderRadius: '8px',
  border: '1px solid #ddd',
  boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
  backgroundColor: '#f9f9f9',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'scale(1.05)',
    boxShadow: '0px 6px 12px rgba(0, 0, 0, 0.3)',
  }
}));

const HorizontalScrollContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  overflowX: 'auto',
  padding: '8px',
}));

const DiseasePreventions: React.FC = () => {
  const [diseasePreventions, setDiseasePreventions] = useState<string[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [selectedDisease, setSelectedDisease] = useState<string>("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("");

  useEffect(() => {
    const fetchDiseasePreventions = async () => {
      if (selectedDisease && selectedSeverity) {
        try {
          // Type assertion to ensure valid indexing
          const diseaseInfo = PREVENTION_INFO[selectedDisease as Disease];
          const preventionInfo = diseaseInfo ? diseaseInfo[selectedSeverity as Severity] : [];
          setDiseasePreventions(preventionInfo);
        } catch (error) {
          console.error(error);
        }
      }
    };
  
    fetchDiseasePreventions();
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

  const handleDiseaseChange = (event: SelectChangeEvent<string>) => {
    setSelectedDisease(event.target.value);
  };

  const handleSeverityChange = (event: SelectChangeEvent<string>) => {
    setSelectedSeverity(event.target.value as string);
  };

  return (
    <div className="bg-white font-sans leading-normal tracking-normal">
      <div className="flex flex-no-wrap">
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>
        <div className="flex flex-col w-full">
          <Header />

          {/* Disease Prevention Form */}
          <Box sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
              Select Disease and Severity
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="body1" gutterBottom>Select Disease:</Typography>
                <Select
                  fullWidth
                  value={selectedDisease}
                  onChange={handleDiseaseChange}
                  displayEmpty
                  inputProps={{ 'aria-label': 'Select Disease' }}
                  sx={{ borderRadius: '8px', boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)' }}
                >
                  <MenuItem value=""><em>--Select Disease--</em></MenuItem>
                  {DISEASE_OPTIONS.map((disease) => (
                    <MenuItem key={disease.value} value={disease.value}>{disease.label}</MenuItem>
                  ))}
                </Select>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body1" gutterBottom>Select Severity:</Typography>
                <Select
                  fullWidth
                  value={selectedSeverity}
                  onChange={handleSeverityChange}
                  displayEmpty
                  inputProps={{ 'aria-label': 'Select Severity' }}
                  sx={{ borderRadius: '8px', boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)' }}
                >
                  <MenuItem value=""><em>--Select Severity--</em></MenuItem>
                  {SEVERITY_OPTIONS.map((severity) => (
                    <MenuItem key={severity.value} value={severity.value}>{severity.label}</MenuItem>
                  ))}
                </Select>
              </Grid>
            </Grid>

            {/* Disease Preventive Measures */}
            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Prevention Measures
              </Typography>
              <PreventionCard>
                {diseasePreventions.length ? (
                  diseasePreventions.map((prevention, index) => (
                    <Typography key={index} variant="body2" sx={{ mb: 1 }}>
                      {prevention}
                    </Typography>
                  ))
                ) : (
                  <Typography variant="body2" color="textSecondary">No prevention measures available.</Typography>
                )}
              </PreventionCard>
            </Box>

            {/* Medicines */}
            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Medicines
              </Typography>
              <HorizontalScrollContainer>
                {medicines.length ? (
                  medicines.map((medicine, index) => (
                    <MedicineCard key={index} onClick={() => console.log("Medicine clicked:", medicine)}>
                      <img
                        src={medicine.medicine_image_url || MedicineImage}
                        alt={medicine.medicine_name}
                        style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                      <Typography variant="body2" sx={{ mt: 2, display: 'inline', fontWeight: 'bold' }}>
                        Medicine Name:
                      </Typography>
                      <Typography variant="body2" sx={{ display: 'inline', ml: 1 }}>
                        {medicine.medicine_name}
                      </Typography>
                      <br />
                      <Typography variant="body2" sx={{ display: 'inline', fontWeight: 'bold' }}>
                        Composition:
                      </Typography>
                      <Typography variant="body2" sx={{ display: 'inline', ml: 1 }}>
                        {medicine.medicine_composition}
                      </Typography>
                      <br />
                      <Typography variant="body2" sx={{ display: 'inline', fontWeight: 'bold' }}>
                        In-Taking Instructions:
                      </Typography>
                      <Typography variant="body2" sx={{ display: 'inline', ml: 1 }}>
                        {medicine.in_taking_instructions}
                      </Typography>
                      <br />
                      <Typography variant="body2" sx={{ display: 'inline', fontWeight: 'bold' }}>
                        Benefits:
                      </Typography>
                      <Typography variant="body2" sx={{ display: 'inline', ml: 1 }}>
                        {medicine.medicine_benefits}
                      </Typography>
                      <br />
                      <Typography variant="body2" sx={{ display: 'inline', fontWeight: 'bold' }}>
                        Description:
                      </Typography>
                      <Typography variant="body2" sx={{ display: 'inline', ml: 1 }}>
                        {medicine.medicine_description}
                      </Typography>
                    </MedicineCard>
                  ))
                ) : (
                  <Typography variant="body2" color="textSecondary">No medicines available for the selected disease and severity.</Typography>
                )}
              </HorizontalScrollContainer>



            </Box>
          </Box>
        </div>
      </div>
    </div>
  );
};

export default DiseasePreventions;
