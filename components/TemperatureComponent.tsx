import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Slider from "@mui/material/Slider";
import Chip from "@mui/material/Chip";
import Fade from "@mui/material/Fade";
import { Cow } from "@/types/types";

const StaticTemperatureComponent = ({ selectedCow }: { selectedCow: Cow }) => {
  const [fadeIn, setFadeIn] = useState(true);
  const [cowTemp, setCowTemp] = useState(0);
  const [healthStatus, setHealthStatus] = useState("Healthy");

  useEffect(() => {
    setFadeIn(true);

    const fetchCowTemperature = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-health/cow/${selectedCow.cowID}/`
        );
        if (response.ok) {
          const data = await response.json();
          setCowTemp(data.temperature);
          updateHealthStatus(data.temperature);
        } else {
          console.error("Error fetching cow temperature");
        }
      } catch (e) {
        console.error("Error fetching cow temperature", e);
      }
    };

    if (selectedCow) {
      fetchCowTemperature();
      // Fetch temperature every 5 seconds
      const interval = setInterval(() => {
        fetchCowTemperature();
      }, 5000);

      // Clean up interval on component unmount
      return () => clearInterval(interval);
    } else {
      setCowTemp(0);
      setHealthStatus("Healthy");
    }
  }, [selectedCow]);

  const getTemperatureColor = () => {
    if (cowTemp < 18.5) return "#007AFF"; // Blue for cold
    if (cowTemp >= 18.5 && cowTemp <= 25) return "#34C759"; // Green for normal
    if (cowTemp > 25 && cowTemp <= 30) return "#FF9500"; // Orange for warm
    return "#FF3B30"; // Red for hot
  };

  const updateHealthStatus = (temp: number) => {
    if (temp < 38.6 || temp > 39.4) {
      setHealthStatus("Unhealthy");
    } else {
      setHealthStatus("Healthy");
    }
  };

  const temperatureColor = getTemperatureColor();

  return (
    <Box
      sx={{
        backgroundColor: "#FFFFFF",
        padding: "38px",
        borderRadius: "20px",
        color: "black",
        marginLeft: "20px",
        width: "600px",
        textAlign: "center",
        boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.4)",
        transition: "transform 0.3s ease-in-out",
        "&:hover": {
          transform: "scale(1.05)",
        },
        "&:hover .temperature-inner-shadow": {
          boxShadow: "inset 0px 0px 20px rgba(255, 255, 255, 0.2)",
        },
      }}
    >
      <Typography variant="h5" gutterBottom sx={{ color: "#007AFF", mb: 2 }}>
        Temperature
      </Typography>
      <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
        Body Temperature (Celsius)
      </Typography>
      <Fade in={fadeIn} timeout={1000}>
        <Box sx={{ mb: 3 }}>
          <Typography
            variant="h2"
            sx={{
              fontWeight: "bold",
              color: temperatureColor,
              display: "inline",
              fontSize: "3rem",
            }}
          >
            {cowTemp}
          </Typography>
          <Typography
            variant="h6"
            sx={{
              display: "inline",
              color: temperatureColor,
              fontSize: "1.5rem",
            }}
          >
            °C
          </Typography>
        </Box>
      </Fade>

      <Slider
        value={cowTemp}
        min={0}
        max={100}
        disabled={true}
        marks={[
          { value: 0, label: "0" },
          { value: 20, label: "20" },
          { value: 40, label: "40" },
          { value: 60, label: "60" },
          { value: 80, label: "80" },
          { value: 100, label: "100" },
        ]}
        sx={{
          color: temperatureColor,
          mb: 3,
          "& .MuiSlider-track": {
            background:
              "linear-gradient(90deg, #007AFF 10%, #34C759 25%, #FF9500 30%, #FF3B30 40%)",
            height: "5px",
          },
          "& .MuiSlider-thumb": {
            backgroundColor: temperatureColor,
            height: 28,
            width: 28,
            transition: "transform 0.3s ease-in-out",
          },
          "& .MuiSlider-rail": {
            opacity: 0.8,
          },
          "& .MuiSlider-markLabel": {
            color: "black",
            fontSize: "1rem",
            fontWeight: "bold",
          },
        }}
      />

      <Box mt={3}>
        <Chip
          label={healthStatus}
          sx={{
            backgroundColor: healthStatus === "Unhealthy" ? "red" : "#34C759",
            color: "white",
            fontSize: "1rem",
            fontWeight: "bold",
            padding: "10px 20px",
          }}
        />
      </Box>
    </Box>
  );
};

export default StaticTemperatureComponent;
