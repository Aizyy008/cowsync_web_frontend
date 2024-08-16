import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Slider from "@mui/material/Slider";
import Chip from "@mui/material/Chip";
import Fade from "@mui/material/Fade";

const StaticTemperatureComponent = () => {
  const temperature = 34.9;
  const [fadeIn, setFadeIn] = React.useState(true); // State to control fade effect

  React.useEffect(() => {
    // Trigger fade-in effect
    setFadeIn(true);
  }, []);

  const getTemperatureColor = () => {
    if (temperature < 18.5) return "#007AFF"; // Blue for cold
    if (temperature >= 18.5 && temperature <= 25) return "#34C759"; // Green for normal
    if (temperature > 25 && temperature <= 30) return "#FF9500"; // Orange for warm
    return "#FF3B30"; // Red for hot
  };

  const getHealthStatus = () => {
    if (temperature < 18.5 || temperature > 30) return "Unhealthy";
    return "Healthy";
  };

  const temperatureColor = getTemperatureColor();

  return (
    <Box
      sx={{
        backgroundColor: "#eef2f3", // Background color
        padding: "38px",
        borderRadius: "20px", // Changed to match the shadow effect
        color: "black",
        marginLeft: "20px",
        width: "600px",
        textAlign: "center",
        boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.4)", // Same shadow as HumidityComponent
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
              fontSize: "3rem", // Adjust as needed
            }}
          >
            {temperature}
          </Typography>
          <Typography
            variant="h6"
            sx={{
              display: "inline",
              color: temperatureColor,
              fontSize: "1.5rem", // Smaller font size for °C
            }}
          >
            °C
          </Typography>
        </Box>
      </Fade>

      <Slider
        value={temperature}
        min={0}
        max={100}
        disabled={false} // Ensure the slider is enabled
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
          mb: 3, // Add margin below the slider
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
            color: "black", // Set the label color 
            fontSize: "1rem",
            fontWeight: "bold",
          },
        }}
      />

      <Box mt={3}>
        <Chip
          label={getHealthStatus()}
          sx={{
            backgroundColor: temperature < 18.5 || temperature > 30 ? "red" : "#34C759",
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
