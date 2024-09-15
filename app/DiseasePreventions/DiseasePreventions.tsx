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
import { useRouter, useSearchParams } from 'next/navigation';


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
const GradientHeader = styled(Typography)(({ theme }) => ({
  background: "#333",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  fontWeight: "bold",
}));

const Label = styled(Typography)(({ theme }) => ({
  fontWeight: "bold",
  color: "#333",
  transition: "color 0.3s ease",
}));

const CustomSelect = styled(Select<string>)(() => ({
  borderRadius: "8px",
  boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)",
  transition: "box-shadow 0.3s ease, transform 0.3s ease",
  "&:hover": {
    boxShadow: "0px 8px 16px rgba(0, 0, 0, 0.2)",
    transform: "scale(1.02)",
  },
}));

const PreventionCard = styled(Box)(({ theme }) => ({
  padding: "10px",
  borderRadius: "12px",
  
  border: "1px solid #ddd",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  transition: "background-color 0.3s ease, box-shadow 0.3s ease",
    background: "linear-gradient(to right, #ff7e5f, #feb47b)",
    boxShadow: "0px 8px 16px rgba(0, 0, 0, 0.2)",
    opacity: 0.9,
    width: "700px",  
    height: "100%",
}));

const MedicineHeader = styled(Typography)(({ theme }) => ({
  fontWeight: "bold",
  marginBottom: "16px",
  color: "##333",
}));

const MedicineCard = styled(Box)(({ theme }) => ({
  padding: "16px",
  borderRadius: "12px",
  border: "1px solid #ddd",
  boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
  background: 'linear-gradient(135deg, #f5f7fa, #c3cfe2)',
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
  cursor: "pointer",
  transition: "transform 0.3s ease, box-shadow 0.3s ease, background 0.3s ease",
  margin: "0 8px",
  overflow: "hidden",
  '&:hover': {
    transform: "scale(1.05)",
    boxShadow: "0px 8px 20px rgba(0, 0, 0, 0.2)",
  },
}));


const HorizontalScrollContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  overflowX: "auto",
  padding: "16px",
}));

const DiseasePreventions: React.FC = () => {
  const [diseasePreventions, setDiseasePreventions] = useState<string[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [selectedDisease, setSelectedDisease] = useState<string>("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("");
  const [hasFMD, setHasFMD] = useState<string>('');
  const [fmdSeverity, setFmdSeverity] = useState<string>('');
  const [hasMastitis, setHasMastitis] = useState<string>('');
  const [mastitisSeverity, setMastitisSeverity] = useState<string>('');

  const router = useRouter();
  const searchParams = useSearchParams(); // Access query parameters

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const hasFMDParam = params.get('hasFMD') || '';
    const fmdSeverityParam = params.get('fmdSeverity') || '';
    const hasMastitisParam = params.get('hasMastitis') || '';
    const mastitisSeverityParam = params.get('mastitisSeverity') || '';

    setHasFMD(hasFMDParam);
    setFmdSeverity(fmdSeverityParam);
    setHasMastitis(hasMastitisParam);
    setMastitisSeverity(mastitisSeverityParam);
  }, [searchParams]);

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
    const fetchDiseasePreventions = async () => {
      if (selectedDisease && selectedSeverity) {
        try {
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
    const selected = event.target.value;
    setSelectedDisease(selected);
    setDiseasePreventions([]);
    setMedicines([]);
  };

  const handleSeverityChange = (event: SelectChangeEvent<string>) => {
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
    <div className="bg-white font-sans leading-normal tracking-normal">
      <div className="flex flex-no-wrap">
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>
        <div className="flex flex-col w-full">
          <Header pageName="Preventive Health Care"/>

          {/* Disease Prevention Form */}
          <Box sx={{ p: 3 }}>
            <GradientHeader variant="h5" gutterBottom>
              Select Disease and Severity
            </GradientHeader>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Label variant="body1" gutterBottom>
                  Select Disease:
                </Label>
                <CustomSelect
                  fullWidth
                  value={selectedDisease}
                  onChange={handleDiseaseChange}
                  displayEmpty
                  inputProps={{ "aria-label": "Select Disease" }}
                >
                  <MenuItem value="">
                    <em>--Select Disease--</em>
                  </MenuItem>
                  {DISEASE_OPTIONS.map((disease) => (
                    <MenuItem key={disease.value} value={disease.value}>
                      {disease.label}
                    </MenuItem>
                  ))}
                </CustomSelect>
              </Grid>
              <Grid item xs={12} md={6}>
                <Label variant="body1" gutterBottom>
                  Select Severity:
                </Label>
                <CustomSelect
                  fullWidth
                  value={selectedSeverity}
                  onChange={handleSeverityChange}
                  displayEmpty
                  inputProps={{ "aria-label": "Select Severity" }}
                >
                  <MenuItem value="">
                    <em>--Select Severity--</em>
                  </MenuItem>
                  {SEVERITY_OPTIONS.map((severity) => (
                    <MenuItem key={severity.value} value={severity.value}>
                      {severity.label}
                    </MenuItem>
                  ))}
                </CustomSelect>
              </Grid>
            </Grid>

            {/* Disease Preventive Measures */}
            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                Prevention Measures
              </Typography>
              <PreventionCard>
                {Array.isArray(diseasePreventions) && diseasePreventions.length > 0 ? (
                  diseasePreventions.map((prevention, index) => (
                    <Typography
                    key={index}
                    variant="body2"
                    sx={{
                      mb: 1,
                      fontWeight: 'semibold',       // Makes the text bold
                      textAlign: 'left',         // Aligns the text to the left
                      width: '100%',             // Ensures the text container takes full width
                    }}
                  >
                    {prevention}
                  </Typography>
                  
                  ))
                ) : (
                  <Typography variant="body2" color="textSecondary">
                    No prevention measures available.
                  </Typography>
                )}
              </PreventionCard>
            </Box>

            {/* Medicines */}
            <Box sx={{ mt: 4 }}>
              <MedicineHeader variant="h6">
                Medicines
              </MedicineHeader>
              <HorizontalScrollContainer>
                {medicines.length ? (
                  medicines.map((medicine, index) => (
                    <MedicineCard key={index} onClick={() => console.log("Medicine clicked:", medicine)}>
                    <Box sx={{ textAlign: "left", marginBottom: "16px" }}>
                      <img
                        src={medicine.medicine_image_url || MedicineImage}
                        alt={medicine.medicine_name}
                        style={{ width: "200px", height: "100px", objectFit: "cover", borderRadius: "8px", display: "block", margin: "auto" }}
                      />
                    </Box>
                    <Box sx={{ textAlign: "left" }}>
                      <Box sx={{ display: "flex", alignItems: "left", mb: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: "bold", mr: 1 }}>
                          Medicine Name:
                        </Typography>
                        <Typography variant="body2">
                          {medicine.medicine_name}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "left", mb: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: "bold", mr: 1 }}>
                          Composition:
                        </Typography>
                        <Typography variant="body2">
                          {medicine.medicine_composition}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "left", mb: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: "bold", mr: 1 }}>
                        Dosage:
                        </Typography>
                        <Typography variant="body2" >
                          {medicine.in_taking_instructions}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "left", mb: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: "bold", mr: 1 }}>
                          Benefits:
                        </Typography>
                        <Typography variant="body2">
                          {medicine.medicine_benefits}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "left", mb: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: "bold", mr: 1 }}>
                          Description:
                        </Typography>
                        <Typography variant="body2">
                          {medicine.medicine_description}
                        </Typography>
                      </Box>
                    </Box>
                  </MedicineCard>
                  

                  ))
                ) : (
                  <Typography variant="body2" color="textSecondary">
                    No medicines available.
                  </Typography>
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
