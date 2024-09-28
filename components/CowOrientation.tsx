import React, { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { Cow } from "@/types/types";

// Function to convert sensor values to rotation degrees
const calculateRotation = (value: number) => {
  // Map the sensor value to a degree range (e.g., -1 to 1 maps to -90° to 90°)
  return value * 90; // Adjust this factor to your needs
};

// Define the keyframes for rotating the arrow based on dynamic input
const dynamicRotate = (rotation: number) => keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(${rotation}deg);
  }
`;

const Arrow = styled.div<{ rotation: number, animate: boolean }>`
  display: inline-block;
  font-size: 2rem;
  color: #007bff;
  transform: rotate(${props => props.rotation}deg);
  transition: transform 0.5s ease-in-out;
  animation: ${props => props.animate ? dynamicRotate(props.rotation) : 'none'} 1s infinite alternate;
`;

const SensorBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin: 10px;
  flex: 1;
`;

const SensorRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 10px;
`;

const SensorLabel = styled.p`
  font-size: 1.2rem;
  color: #555;
  margin: 0;
`;

const SensorValue = styled.p`
  font-size: 1.2rem;
  color: #333;
  margin: 0;
`;

const SensorContainer = styled.div`
  display: flex;
  width: 100%;
  max-width: 800px;
  justify-content: space-between;
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #FFFFFF;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const Header = styled.h2`
  color: #007bff;
  font-size: 2rem;
  margin-bottom: 20px;
  text-align: center;
`;

const CowOrientation: React.FC<{ selectedCow: Cow }> = ({ selectedCow }) => {
  const [sensorData, setSensorData] = useState({
    accelX: 0,
    accelY: 0,
    accelZ: 0,
    gyroX: 0,
    gyroY: 0,
    gyroZ: 0
  });

  const [isCowSelected, setIsCowSelected] = useState(!!selectedCow);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    const fetchSensorData = async () => {
      try {
        if (selectedCow) {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-health/cow/${selectedCow.cowID}/`
          );
          if (response.ok) {
            const data = await response.json();
            setSensorData({
              accelX: data.accel_x || 0,
              accelY: data.accel_y || 0,
              accelZ: data.accel_z || 0,
              gyroX: data.gyro_x || 0,
              gyroY: data.gyro_y || 0,
              gyroZ: data.gyro_z || 0
            });
          } else {
            console.error("Error fetching sensor data");
          }
        }
      } catch (e) {
        console.error("Error fetching sensor data", e);
      }
    };

    if (selectedCow) {
      setIsCowSelected(true);
      fetchSensorData(); // Fetch initially when cow is selected
      interval = setInterval(fetchSensorData, 5000); // Fetch every 5 seconds
    } else {
      setIsCowSelected(false);
      setSensorData({
        accelX: 0,
        accelY: 0,
        accelZ: 0,
        gyroX: 0,
        gyroY: 0,
        gyroZ: 0
      });
    }

    return () => {
      if (interval) clearInterval(interval); // Cleanup interval on component unmount or cow change
    };

  }, [selectedCow]); // Fetch data when selectedCow changes

  const isValueZero = (value: number) => value === 0;

  return (
    <Container >
      <Header>Cow Orientation</Header>
      
      <SensorContainer >
        <SensorBox>
          <SensorRow>
            <SensorLabel>Accel X:</SensorLabel>
            <SensorValue>{selectedCow ? sensorData.accelX : 0}</SensorValue>
            <Arrow rotation={calculateRotation(sensorData.accelX)} animate={!isValueZero(sensorData.accelX) && isCowSelected}>↑</Arrow>
          </SensorRow>
          <SensorRow>
            <SensorLabel>Accel Y:</SensorLabel>
            <SensorValue>{selectedCow ? sensorData.accelY : 0}</SensorValue>
            <Arrow rotation={calculateRotation(sensorData.accelY)} animate={!isValueZero(sensorData.accelY) && isCowSelected}>↑</Arrow>
          </SensorRow>
          <SensorRow>
            <SensorLabel>Accel Z:</SensorLabel>
            <SensorValue>{selectedCow ? sensorData.accelZ : 0}</SensorValue>
            <Arrow rotation={calculateRotation(sensorData.accelZ)} animate={!isValueZero(sensorData.accelZ) && isCowSelected}>↑</Arrow>
          </SensorRow>
        </SensorBox>

        <SensorBox>
          <SensorRow>
            <SensorLabel>Gyro X:</SensorLabel>
            <SensorValue>{selectedCow ? sensorData.gyroX : 0}</SensorValue>
            <Arrow rotation={calculateRotation(sensorData.gyroX)} animate={!isValueZero(sensorData.gyroX) && isCowSelected}>↑</Arrow>
          </SensorRow>
          <SensorRow>
            <SensorLabel>Gyro Y:</SensorLabel>
            <SensorValue>{selectedCow ? sensorData.gyroY : 0}</SensorValue>
            <Arrow rotation={calculateRotation(sensorData.gyroY)} animate={!isValueZero(sensorData.gyroY) && isCowSelected}>↑</Arrow>
          </SensorRow>
          <SensorRow>
            <SensorLabel>Gyro Z:</SensorLabel>
            <SensorValue>{selectedCow ? sensorData.gyroZ : 0}</SensorValue>
            <Arrow rotation={calculateRotation(sensorData.gyroZ)} animate={!isValueZero(sensorData.gyroZ) && isCowSelected}>↑</Arrow>
          </SensorRow>
        </SensorBox>
      </SensorContainer>
    </Container>
  );
};

export default CowOrientation;
