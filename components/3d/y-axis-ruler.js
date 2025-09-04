"use client";

import { useMemo } from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

export function YAxisRuler({ visible = true, height = 10, tickSpacing = 1 }) {
  const ticks = useMemo(() => {
    if (!visible) return [];
    
    const tickArray = [];
    const numTicks = Math.floor(height / tickSpacing);
    
    for (let i = 0; i <= numTicks; i++) {
      const y = i * tickSpacing;
      const isMajor = i % 5 === 0; // Every 5th tick is major
      
      tickArray.push({
        position: [0, y, 0],
        length: isMajor ? 0.3 : 0.15,
        label: isMajor ? y.toString() : null,
        isMajor
      });
    }
    
    return tickArray;
  }, [visible, height, tickSpacing]);

  if (!visible) return null;

  return (
    <group position={[5, 0, 0]}>
      {/* Y-axis line */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attachObject={['attributes', 'position']}
            count={2}
            array={new Float32Array([0, 0, 0, 0, height, 0])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#4ade80" linewidth={2} />
      </line>
      
      {/* Tick marks and labels */}
      {ticks.map((tick, index) => (
        <group key={index} position={tick.position}>
          {/* Tick mark */}
          <line>
            <bufferGeometry>
              <bufferAttribute
                attachObject={['attributes', 'position']}
                count={2}
                array={new Float32Array([0, 0, 0, tick.length, 0, 0])}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial 
              color={tick.isMajor ? "#4ade80" : "#86efac"} 
              linewidth={tick.isMajor ? 2 : 1} 
            />
          </line>
          
          {/* Label for major ticks */}
          {tick.label && (
            <Text
              position={[tick.length + 0.2, 0, 0]}
              fontSize={0.2}
              color="#4ade80"
              anchorX="left"
              anchorY="middle"
            >
              {tick.label}
            </Text>
          )}
        </group>
      ))}
      
      {/* Y-axis label */}
      <Text
        position={[0.5, height + 0.5, 0]}
        fontSize={0.3}
        color="#4ade80"
        anchorX="center"
        anchorY="middle"
      >
        Y
      </Text>
    </group>
  );
}
