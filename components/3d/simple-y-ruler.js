"use client";

import { useMemo, useRef, useEffect } from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

export function SimpleYAxisRuler({ visible = true, height = 8, tickSpacing = 1 }) {
  const groupRef = useRef();

  const tickPositions = useMemo(() => {
    const positions = [];
    for (let i = 0; i <= height; i += tickSpacing) {
      positions.push(i);
    }
    return positions;
  }, [height, tickSpacing]);

  if (!visible) return null;

  return (
    <group ref={groupRef} position={[4, 0, 0]}>
      {/* Main Y-axis line */}
      <mesh position={[0, height/2, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, height, 8]} />
        <meshBasicMaterial color="#4ade80" />
      </mesh>

      {/* Tick marks and labels */}
      {tickPositions.map((y, index) => {
        const isMajor = index % 5 === 0;
        return (
          <group key={index} position={[0, y, 0]}>
            {/* Tick mark */}
            <mesh position={[isMajor ? 0.15 : 0.1, 0, 0]} rotation={[0, 0, Math.PI/2]}>
              <cylinderGeometry args={[0.01, 0.01, isMajor ? 0.3 : 0.2, 6]} />
              <meshBasicMaterial color={isMajor ? "#4ade80" : "#86efac"} />
            </mesh>
            
            {/* Label for major ticks */}
            {isMajor && (
              <Text
                position={[0.4, 0, 0]}
                fontSize={0.25}
                color="#4ade80"
                anchorX="left"
                anchorY="middle"
              >
                {y.toString()}
              </Text>
            )}
          </group>
        );
      })}
      
      {/* Y-axis label */}
      <Text
        position={[0.5, height + 0.5, 0]}
        fontSize={0.4}
        color="#4ade80"
        anchorX="center"
        anchorY="middle"
      >
        Y
      </Text>
    </group>
  );
}
