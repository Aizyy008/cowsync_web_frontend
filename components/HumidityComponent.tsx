import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import Chip from "@mui/material/Chip";
import { styled } from "@mui/system";

const HumidityProgress = styled(CircularProgress)(({ theme }) => ({
  color: "#007AFF", // Default color for the progress
  '&.MuiCircularProgress-root': {
    strokeLinecap: 'round',
  },
}));

const HumidityComponent = () => {
  const humidity = 58;

  const getHumidityColor = () => {
    if (humidity < 30) return "#007AFF"; // Blue for dry
    if (humidity >= 30 && humidity <= 60) return "#34C759"; // Green for optimal
    if (humidity > 60 && humidity <= 80) return "#FF9500"; // Orange for high
    return "#FF3B30"; // Red for very high
  };

  const getHumidityStatus = () => {
    if (humidity < 30) return "Dry";
    if (humidity >= 30 && humidity <= 60) return "Optimal";
    if (humidity > 60 && humidity <= 80) return "High";
    return "Very High";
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
        className=""
      >
        <HumidityProgress
          variant="determinate"
          value={humidity}
          size={200} // Larger size for better visibility
          thickness={6} // Slightly thicker for better impact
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
            fontSize: "2.5rem", // Larger font size for percentage
            fontWeight: "bold",
            color: getHumidityColor(),
            // textShadow: "0px 0px 10px rgba(0, 0, 0, 0.5)", // Add text shadow for depth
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
