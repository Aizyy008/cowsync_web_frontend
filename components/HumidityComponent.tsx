import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import Chip from "@mui/material/Chip";
import { styled } from "@mui/system";
import { Cow } from "@/types/types";

const HumidityProgress = styled(CircularProgress)(({ theme }) => ({
  color: "#007AFF",
  '&.MuiCircularProgress-root': {
    strokeLinecap: 'round',
  },
}));

const HumidityComponent = ({ selectedCow }: { selectedCow: Cow | null }) => {
  const [humidity, setHumidity] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;

    const fetchHumidity = async () => {
      if (selectedCow) {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-health/cow/${selectedCow.cowID}/`
          );
          if (response.ok) {
            const data = await response.json();
            setHumidity(data.humidity); // Assuming 'humidity' is the field name
          } else {
            console.error("Error fetching humidity");
          }
        } catch (e) {
          console.error("Error fetching humidity", e);
        }
      } else {
        // Reset humidity if no cow is selected
        setHumidity(0);
      }
    };

    if (selectedCow) {
      fetchHumidity(); // Fetch initially when cow is selected
      interval = setInterval(fetchHumidity, 5000); // Fetch every 5 seconds
    } else {
      // Reset values if no cow is selected
      setHumidity(0);
    }

    return () => clearInterval(interval); // Cleanup interval on component unmount or cow change

  }, [selectedCow]); // Fetch data when selectedCow changes

  const getHumidityColor = () => {
    if (humidity < 40) return "#007AFF"; // Blue for low
    if (humidity >= 40 && humidity <= 70) return "#34C759"; // Green for optimal
    if (humidity > 70 && humidity <= 75) return "#FF9500"; // Orange for high
    return "#FF3B30"; // Red for very high
  };

  const getHumidityStatus = () => {
    if (humidity < 40) return "Low"; // Low humidity
    if (humidity >= 40 && humidity <= 70) return "Optimal"; // Optimal range
    if (humidity > 70 && humidity <= 75) return "High"; // High humidity
    return "Very High"; // Very high humidity
  };

  return (
    <Box
      sx={{
        backgroundColor: "#eef2f3",
        padding: "15px",
        borderRadius: "20px",
        color: "black",
        width: "600px",
        textAlign: "center",
        boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.4)",
        transition: "transform 0.3s ease-in-out",
        "&:hover": {
          transform: "scale(1.05)",
        },
        "&:hover .humidity-inner-shadow": {
          boxShadow: "inset 0px 0px 20px rgba(255, 255, 255, 0.2)",
        },
      }}
    >
      <Typography variant="h5" gutterBottom sx={{ color: "#007AFF" }}>
        Humidity Level
      </Typography>
      <Typography variant="body1" gutterBottom>
        Ambient Humidity (%)
      </Typography>

      <Box
        sx={{
          position: "relative",
          display: "inline-flex",
          justifyContent: "center",
          marginBottom: "20px",
        }}
      >
        <HumidityProgress
          variant="determinate"
          value={humidity}
          size={200}
          thickness={6}
          sx={{
            color: getHumidityColor(),
            "& .MuiCircularProgress-circle": {
              strokeLinecap: "round",
            },
          }}
        />
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: "absolute",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "2.5rem",
            fontWeight: "bold",
            color: getHumidityColor(),
          }}
        >
          {humidity}%
        </Box>
      </Box>

      <Box>
        <Chip
          label={getHumidityStatus()}
          sx={{
            backgroundColor: getHumidityColor(),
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

export default HumidityComponent;
