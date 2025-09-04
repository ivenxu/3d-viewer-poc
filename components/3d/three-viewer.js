"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid } from "@react-three/drei";
import * as THREE from "three";
import { ModelLoader } from "./model-loader";
import { SimpleYAxisRuler } from "./simple-y-ruler";

function Cube() {
  return (
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="orange" />
    </mesh>
  );
}

export function ThreeViewer({ fileData, fileName, fileType, onDimensionsCalculated }) {
  return (
    <div className="h-[600px] w-full rounded-xl overflow-hidden border bg-slate-50">
      <Canvas
        camera={{ position: [5, 5, 5], fov: 50 }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        
        {/* Grid for X-Z plane reference */}
        <Grid 
          args={[10, 10]} 
          cellSize={0.5} 
          cellThickness={0.5} 
          cellColor={'#6f6f6f'} 
          sectionSize={5} 
          sectionThickness={1.5} 
          sectionColor={'#9d4b4b'} 
          fadeDistance={25} 
          fadeStrength={1} 
          followCamera={false} 
          infiniteGrid={true} 
        />
        
        {/* THREE.AxesHelper - shows X (red), Y (green), Z (blue) at origin */}
        {fileData && <axesHelper args={[5]} />}
        
        {/* Simple Y-axis ruler with measurements */}
        <SimpleYAxisRuler 
          visible={!!fileData} 
          height={8} 
          tickSpacing={1} 
        />
        
        {/* Model or default cube */}
        {fileData ? (
          <ModelLoader 
            fileData={fileData} 
            fileName={fileName} 
            fileType={fileType} 
            onDimensionsCalculated={onDimensionsCalculated}
            showOnBed={false}
          />
        ) : (
          <Cube />
        )}
        
        {/* Controls */}
        <OrbitControls 
          makeDefault 
          enableDamping 
          dampingFactor={0.08}
          minDistance={3}
          maxDistance={20}
          maxPolarAngle={Math.PI * 0.9}
        />
      </Canvas>
    </div>
  );
}
