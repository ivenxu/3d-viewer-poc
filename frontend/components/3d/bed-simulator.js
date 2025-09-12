"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { ModelLoader } from "./model-loader";
import { PrinterBed } from "./printer-bed";

export function BedSimulator({ fileData, fileName, fileType, printer, onDimensionsCalculated, modelDimensions }) {
  if (!printer) return null;

  // Calculate camera position based on printer size to ensure full visibility
  const printerScale = 0.01;
  const maxDimension = Math.max(printer.x, printer.y, printer.z) * printerScale;
  const cameraDistance = Math.max(4, maxDimension * 2);

  return (
    <div className="relative">
      <div className="h-[500px] w-full rounded-xl overflow-hidden border bg-slate-50">
        <Canvas
          camera={{ 
            position: [cameraDistance * 0.8, cameraDistance * 0.8, cameraDistance * 0.8], 
            fov: 50 
          }}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.shadowMap.enabled = true;
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
          }}
        >
          {/* Lighting optimized for bed view */}
          <ambientLight intensity={0.4} />
          <directionalLight 
            position={[5, 8, 5]} 
            intensity={1.2}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={50}
            shadow-camera-left={-10}
            shadow-camera-right={10}
            shadow-camera-top={10}
            shadow-camera-bottom={-10}
          />
          
          {/* Point light for better model illumination */}
          <pointLight position={[0, 5, 0]} intensity={0.5} />
          
        {/* Moveable Printer Assembly Group */}
        <group name="printerAssembly">
          {/* Printer Bed */}
          <PrinterBed printer={printer} visible={true} />
          
          {/* Model positioned on bed with overflow shader */}
          {fileData && (
            <ModelLoader 
              fileData={fileData} 
              fileName={fileName} 
              fileType={fileType} 
              onDimensionsCalculated={onDimensionsCalculated}
              printer={printer}
              showOnBed={true}
            />
          )}
        </group>          {/* Enhanced Controls for better movement */}
          <OrbitControls 
            makeDefault 
            enableDamping 
            dampingFactor={0.08}
            minDistance={1}
            maxDistance={cameraDistance * 3}
            maxPolarAngle={Math.PI * 0.95} // Allow almost full rotation
            minPolarAngle={Math.PI * 0.05} // Prevent complete flip
            enablePan={true} // Enable panning to move the view around
            panSpeed={1.5} // Increase pan speed for easier movement
            rotateSpeed={1.0}
            zoomSpeed={1.2}
            target={[0, printer.z * printerScale * 0.3, 0]} // Target slightly above bed center
          />
        </Canvas>
      </div>
      
      {/* Control Hints Overlay */}
      <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
        💡 Right-click + drag to move printer around
      </div>
    </div>
  );
}
