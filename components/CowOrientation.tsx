import React from 'react';
import styled, { keyframes } from 'styled-components';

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

const Arrow = styled.div<{ rotation: number }>`
  display: inline-block;
  font-size: 2rem;
  color: #007bff;
  transform: rotate(${props => props.rotation}deg);
  transition: transform 0.5s ease-in-out;
  animation: ${props => dynamicRotate(props.rotation)} 1s infinite alternate;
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

const CowOrientation: React.FC = () => {
  // Static values for demonstration (you can replace these with real sensor data)
  const accelX = 0.5;
  const accelY = 0.3;
  const accelZ = 9.8;
  const gyroX = 0.1;
  const gyroY = 0.2;
  const gyroZ = 15;

  return (
    <Container>
      <Header>Cow Orientation</Header>
      <SensorContainer>
        <SensorBox>
          <SensorRow>
            <SensorLabel>Accel X:</SensorLabel>
            <SensorValue>{accelX}</SensorValue>
            <Arrow rotation={calculateRotation(accelX)}>↑</Arrow>
          </SensorRow>
          <SensorRow>
            <SensorLabel>Accel Y:</SensorLabel>
            <SensorValue>{accelY}</SensorValue>
            <Arrow rotation={calculateRotation(accelY)}>↑</Arrow>
          </SensorRow>
          <SensorRow>
            <SensorLabel>Accel Z:</SensorLabel>
            <SensorValue>{accelZ}</SensorValue>
            <Arrow rotation={calculateRotation(accelZ)}>↑</Arrow>
          </SensorRow>
        </SensorBox>

        <SensorBox>
          <SensorRow>
            <SensorLabel>Gyro X:</SensorLabel>
            <SensorValue>{gyroX}</SensorValue>
            <Arrow rotation={calculateRotation(gyroX)}>↑</Arrow>
          </SensorRow>
          <SensorRow>
            <SensorLabel>Gyro Y:</SensorLabel>
            <SensorValue>{gyroY}</SensorValue>
            <Arrow rotation={calculateRotation(gyroY)}>↑</Arrow>
          </SensorRow>
          <SensorRow>
            <SensorLabel>Gyro Z:</SensorLabel>
            <SensorValue>{gyroZ}</SensorValue>
            <Arrow rotation={calculateRotation(gyroZ)}>↑</Arrow>
          </SensorRow>
        </SensorBox>
      </SensorContainer>
    </Container>
  );
};

export default CowOrientation;

// Styled Components for additional styling

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #eef2f3;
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

