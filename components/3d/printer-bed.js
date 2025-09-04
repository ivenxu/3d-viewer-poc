import { useMemo } from 'react';
import * as THREE from 'three';
import { Text } from '@react-three/drei';

export function PrinterBed({ printer, visible = true }) {
  // Convert mm to Three.js units (1 Three.js unit = ~100mm for our scale)
  const scale = 0.01;
  
  const bedDimensions = useMemo(() => ({
    width: printer.x * scale,
    depth: printer.y * scale,
    height: 0.05, // Thin bed platform
    buildHeight: printer.z * scale
  }), [printer]);

  if (!visible || !printer) return null;

  return (
    <group>
      {/* Bed Platform */}
      <mesh position={[0, -bedDimensions.height/2, 0]} receiveShadow>
        <boxGeometry args={[bedDimensions.width, bedDimensions.height, bedDimensions.depth]} />
        <meshStandardMaterial 
          color="#2c3e50" 
          roughness={0.8}
          metalness={0.2}
        />
      </mesh>

      {/* Build Volume Outline (wireframe box showing print area) */}
      <mesh position={[0, bedDimensions.buildHeight/2, 0]}>
        <boxGeometry args={[bedDimensions.width, bedDimensions.buildHeight, bedDimensions.depth]} />
        <meshBasicMaterial 
          color="#3498db" 
          wireframe={true} 
          opacity={0.3}
          transparent={true}
        />
      </mesh>

      {/* Bed Grid Lines */}
      <gridHelper 
        args={[
          Math.max(bedDimensions.width, bedDimensions.depth), 
          10, 
          '#34495e', 
          '#95a5a6'
        ]} 
        position={[0, 0.001, 0]} 
      />

      {/* Bed Labels */}
      <Text
        position={[0, 0.1, bedDimensions.depth/2 + 0.2]}
        rotation={[-Math.PI/2, 0, 0]}
        fontSize={0.15}
        color="#2c3e50"
        anchorX="center"
        anchorY="middle"
      >
        {printer.name}
      </Text>

      <Text
        position={[bedDimensions.width/2 + 0.2, 0.1, bedDimensions.depth/2]}
        rotation={[-Math.PI/2, 0, 0]}
        fontSize={0.1}
        color="#7f8c8d"
        anchorX="center"
        anchorY="middle"
      >
        {printer.x}×{printer.y}×{printer.z}mm
      </Text>

      {/* Corner markers */}
      {[
        [-bedDimensions.width/2, 0.01, -bedDimensions.depth/2],
        [bedDimensions.width/2, 0.01, -bedDimensions.depth/2],
        [-bedDimensions.width/2, 0.01, bedDimensions.depth/2],
        [bedDimensions.width/2, 0.01, bedDimensions.depth/2]
      ].map((pos, i) => (
        <mesh key={i} position={pos}>
          <cylinderGeometry args={[0.02, 0.02, 0.01]} />
          <meshStandardMaterial color="#e74c3c" />
        </mesh>
      ))}
    </group>
  );
}
