"use client";
import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/Sidebar";
import TemperatureComponent from "../../components/TemperatureComponent";
import HumidityComponent from "../../components/HumidityComponent";
import CowOrientation from "../../components/CowOrientation";
import { HeartRateChart } from '../../components/charts/IotCharts/HeartRateChart';
import { OxygenChart } from "@/components/charts/IotCharts/OxygenChart";
import Header from "@/components/Header";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import noImage from "../../assets/no-cow-image.png";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import { useRouter } from 'next/navigation';


const IOtDiseaseDetails: React.FC = () => {
  const [cows, setCows] = useState<any[]>([]);
  const [selectedCow, setSelectedCow] = useState<any | null>(null);
  const detailBoxRef = useRef<HTMLDivElement>(null);
  
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (detailBoxRef.current && !detailBoxRef.current.contains(event.target as Node)) {
        setSelectedCow(null);
      }
    };
  
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  useEffect(() => {
    const fetchCows = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-farm-cows-record/${localStorage.getItem("farm_id")}/`);
        if (!response.ok) throw new Error('Failed to fetch cows');
        const data = await response.json();
        setCows(data);
        const urlParams = new URLSearchParams(window.location.search);
        const cowID = urlParams.get('cowID');

        if (cowID) {
          // Find the cow with the matching ID and set it as selected
          const cow = data.find((cow: { cowID: number; }) => cow.cowID === Number(cowID));
          setSelectedCow(cow);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchCows();
  }, []);

  const handleButtonClick = (cow: any) => {
    const { hasFMD, fmdSeverity, hasMastitis, mastitisSeverity } = checkForDisease(cow);
    
    // Build the query string
    const queryString = new URLSearchParams({
      hasFMD: hasFMD.toString(),
      fmdSeverity,
      hasMastitis: hasMastitis.toString(),
      mastitisSeverity,
    }).toString();

    if(typeof window !== "undefined"){
      localStorage.setItem("hasFMD", hasFMD.toString());
      localStorage.setItem("hasMastitis", hasMastitis.toString());
      localStorage.setItem("fmdSeverity", fmdSeverity);
      localStorage.setItem("mastitisSeverity", mastitisSeverity);

    }
    router.push(`../DiseasePreventions`);
  };
  
  
  // Function to check for disease conditions
  const checkForDisease = (cow: any) => {
    let hasFMD = false;
    let fmdSeverity = 'L'; // Default severity for FMD
    let hasMastitis = false;
    let mastitisSeverity = 'L'; // Default severity for Mastitis
  
    // Example conditions to determine FMD presence and severity
    if (cow.temperature > 30 ) {
      hasFMD = true;
      if (cow.temperature > 40) {
        fmdSeverity = 'H';
      } else if (cow.temperature > 39.5) {
        fmdSeverity = 'M';
      } else {
        fmdSeverity = 'L';
      }
    }
    
  
    // Example conditions to determine Mastitis presence and severity
    if (cow.oxygen_level < 90 && cow.humidity_level > 75) {
      hasMastitis = true;
      if (cow.oxygen_level < 85) {
        mastitisSeverity = 'H';
      } else if (cow.oxygen_level < 88) {
        mastitisSeverity = 'M';
      } else {
        mastitisSeverity = 'L';
      }
    }
  
    return { hasFMD, fmdSeverity, hasMastitis, mastitisSeverity };
  };
  
  


  return (
    <div className="bg-gradient-to-b from-gray-50 to-blue-100 font-sans leading-normal tracking-normal">
      <div className="flex flex-no-wrap">
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>
        <div className="flex flex-col w-full">
          <Header pageName="Cows Health Analysis"/>
          <h1 className="grid-cols-1 text-4xl font-semibold text-center text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 my-2" >
            Select a Cow
          </h1>
          <div className="grid grid-cols-1 ml-7 mr-7">
            <div className="flex justify-center">
              <Box
              className="bg-white ml-2"
                sx={{
                  display: 'flex',
                  overflowX: 'auto',
                  whiteSpace: 'nowrap',
                  width: '100%',
                  padding: '10px',
                  borderBottom: '2px solid #ddd',
                  borderRadius: '12px',
                  boxShadow: '0px 2px 6px rgba(0, 0, 0, 0.1)',
                  '&::-webkit-scrollbar': {
                    display: 'none',
                  },
                  msOverflowStyle: 'none',
                  scrollbarWidth: 'none',
                }}
              >
                <Box
                  sx={{
                    display: 'inline-flex',
                    gap: '10px',
                  }}
                >
                  {cows.map(cow => (
                    <Box
                      key={cow.cowID}
                      sx={{
                        cursor: 'pointer',
                        backgroundColor: cow.health_status === 'Healthy' ? '#e0f7e9' : '#fde0e0',
                        borderRadius: '12px',
                        boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
                        overflow: 'hidden',
                        width: '120px',
                        height: '120px',
                        position: 'relative',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        '&:hover': {
                          transform: 'scale(1.05)',
                          boxShadow: '0px 6px 12px rgba(0, 0, 0, 0.3)',
                        },
                        '& img': {
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: 'inherit',
                        },
                      }}
                      onClick={() => setSelectedCow(cow)}
                    >
                      <img
                        src={cow.cow_image_url || noImage.src}
                        alt={`Cow ${cow.cowID}`}
                      />
                      {cow.health_status === 'Healthy' ? (
                        <CheckCircleIcon 
                          sx={{
                            position: 'absolute',
                            bottom: 4,
                            right: 4,
                            color: 'green',
                            fontSize: '24px',
                          }}
                        />
                      ) : (
                        <ErrorIcon 
                          sx={{
                            position: 'absolute',
                            bottom: 4,
                            right: 4,
                            color: 'red',
                            fontSize: '24px',
                          }}
                        />
                      )}
                    </Box>
                  ))}
                </Box>
              </Box>
            </div>
          </div>
          <div>
            {selectedCow && (
              <Box
                ref={detailBoxRef}
                className="bg-white p-4 rounded-xl shadow-lg mt-4 ml-10 inline-block overflow-hidden"

              >
                <Typography className="mb-2"variant="h6">Selected Cow Details</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <img
                    src={selectedCow.cow_image_url || noImage.src}
                    alt={`Cow ${selectedCow.cowID}`}
                    style={{
                      width: '150px',
                      height: '150px',
                      borderRadius: '12px',
                      objectFit: 'cover',
                      marginRight: '16px',
                      boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
                    }}
                  />
                  <Box>
                    <Typography variant="body1"><strong>ID:</strong> {selectedCow.cowID}</Typography>
                    <Typography variant="body1"><strong>Breed:</strong> {selectedCow.breed}</Typography>
                    <Typography variant="body1"><strong>Age:</strong> {selectedCow.age}</Typography>
                    <Typography variant="body1"><strong>Weight:</strong> {selectedCow.weight} kg</Typography>
                    <Typography variant="body1"><strong>Date Of Entry:</strong> {selectedCow.date_of_entry}</Typography>
                    <Typography variant="body1">
                      <strong>Status:</strong> {selectedCow.health_status === "Healthy" ? "Healthy" : "Unhealthy"}
                    </Typography>
                    {selectedCow.health_status !== "Healthy" && (
                      <Button
                        variant="contained"
                        color="secondary"
                        sx={{
                          mt: 2,
                          backgroundColor: 'red',
                          color: 'white',
                          borderRadius: '20px',
                          padding: '4px 12px',
                          '&:hover': {
                            backgroundColor: '#cc0000',
                          },
                        }}
                        onClick={handleButtonClick}
                      >
                        Check Prevention
                      </Button>
                    )}
                  </Box>
                </Box>
              </Box>
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 ">
            <div className="flex justify-center">
              <TemperatureComponent selectedCow={selectedCow}/>
            </div>
            <div className="mr-10">
              <HumidityComponent selectedCow={selectedCow}/>
            </div>
          </div>
          <div className="mt-8 p-6 mr-10">
            <CowOrientation selectedCow={selectedCow}/>
          </div>
          <div className="ml-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="w-auto content-center mt-8 bg-gray-50 p-6 rounded-lg shadow mr-10">
              <HeartRateChart selectedCow={selectedCow}/>
            </div>
            <div className="  w-auto content-center mt-8 bg-gray-50 p-6 rounded-lg shadow mr-10">
              <OxygenChart selectedCow={selectedCow}/>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IOtDiseaseDetails;
