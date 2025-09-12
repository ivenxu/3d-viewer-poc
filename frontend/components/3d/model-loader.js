"use client";

import { useEffect, useRef, useState } from 'react';
import { STLLoader } from 'three-stdlib';
import { OBJLoader } from 'three-stdlib';
import * as THREE from 'three';

// Helper function to calculate face area from vertices
function calculateFaceArea(vertices, face) {
  const v1 = new THREE.Vector3().fromArray(vertices, face.a * 3);
  const v2 = new THREE.Vector3().fromArray(vertices, face.b * 3);
  const v3 = new THREE.Vector3().fromArray(vertices, face.c * 3);
  
  const edge1 = new THREE.Vector3().subVectors(v2, v1);
  const edge2 = new THREE.Vector3().subVectors(v3, v1);
  const cross = new THREE.Vector3().crossVectors(edge1, edge2);
  
  return cross.length() * 0.5;
}

// Find the most stable orientation by analyzing face areas and center of mass
function findOptimalOrientation(geometry) {
  const positions = geometry.attributes.position.array;
  const faces = [];
  
  // Extract faces from geometry
  if (geometry.index) {
    const indices = geometry.index.array;
    for (let i = 0; i < indices.length; i += 3) {
      faces.push({
        a: indices[i],
        b: indices[i + 1],
        c: indices[i + 2]
      });
    }
  } else {
    for (let i = 0; i < positions.length / 9; i++) {
      faces.push({
        a: i * 3,
        b: i * 3 + 1,
        c: i * 3 + 2
      });
    }
  }
  
  // Test different orientations
  const orientations = [
    { rotation: new THREE.Matrix4().makeRotationX(Math.PI / 2), name: 'Rotate-X+90' },
    { rotation: new THREE.Matrix4().makeRotationX(-Math.PI / 2), name: 'Rotate-X-90' },
    { rotation: new THREE.Matrix4().makeRotationZ(Math.PI / 2), name: 'Rotate-Z+90' },
    { rotation: new THREE.Matrix4().makeRotationZ(-Math.PI / 2), name: 'Rotate-Z-90' },
    { rotation: new THREE.Matrix4().makeRotationX(Math.PI), name: 'Flip-X' },
    { rotation: new THREE.Matrix4().makeRotationZ(Math.PI), name: 'Flip-Z' },
    { rotation: new THREE.Matrix4().identity(), name: 'Original' }
  ];
  
  let bestOrientation = { rotation: new THREE.Matrix4().identity(), score: 0, name: 'Original' };
  
  orientations.forEach(orientation => {
    const testGeometry = geometry.clone();
    
    // Apply rotation using matrix transformation
    testGeometry.applyMatrix4(orientation.rotation);
    
    testGeometry.computeBoundingBox();
    const boundingBox = testGeometry.boundingBox;
    const size = new THREE.Vector3();
    boundingBox.getSize(size);
    
    // Calculate stability metrics
    const aspectRatio = size.x * size.z / (size.y * size.y); // Wide/low is more stable
    const bottomThreshold = boundingBox.min.y + (size.y * 0.05); // Bottom 5%
    
    let bottomArea = 0;
    let totalBottomFaces = 0;
    const testPositions = testGeometry.attributes.position.array;
    
    // Analyze faces near the bottom
    faces.forEach(face => {
      const v1 = new THREE.Vector3(
        testPositions[face.a * 3],
        testPositions[face.a * 3 + 1],
        testPositions[face.a * 3 + 2]
      );
      const v2 = new THREE.Vector3(
        testPositions[face.b * 3],
        testPositions[face.b * 3 + 1],
        testPositions[face.b * 3 + 2]
      );
      const v3 = new THREE.Vector3(
        testPositions[face.c * 3],
        testPositions[face.c * 3 + 1],
        testPositions[face.c * 3 + 2]
      );
      
      // Check if face is at the bottom and roughly horizontal
      const avgY = (v1.y + v2.y + v3.y) / 3;
      if (avgY <= bottomThreshold) {
        // Calculate face normal to check if it's facing down
        const edge1 = new THREE.Vector3().subVectors(v2, v1);
        const edge2 = new THREE.Vector3().subVectors(v3, v1);
        const normal = new THREE.Vector3().crossVectors(edge1, edge2).normalize();
        
        // If normal points downward (good for bed contact)
        if (normal.y < -0.3) {
          const area = edge1.cross(edge2).length() * 0.5;
          bottomArea += area;
          totalBottomFaces++;
        }
      }
    });
    
    // Scoring: prioritize large contact area and low center of gravity
    const contactScore = bottomArea * 1000; // Large weight for contact area
    const stabilityScore = aspectRatio * 100; // Reward wide, low objects
    const heightPenalty = size.y * 10; // Penalize tall objects
    const totalScore = contactScore + stabilityScore - heightPenalty;
    
    console.log(`${orientation.name}: contact=${contactScore.toFixed(2)}, stability=${stabilityScore.toFixed(2)}, height_penalty=${heightPenalty.toFixed(2)}, total=${totalScore.toFixed(2)}`);
    
    if (totalScore > bestOrientation.score) {
      bestOrientation = {
        rotation: orientation.rotation.clone(),
        score: totalScore,
        name: orientation.name,
        metrics: {
          contactArea: bottomArea,
          aspectRatio: aspectRatio,
          height: size.y
        }
      };
    }
    
    testGeometry.dispose();
  });
  
  console.log(`Best orientation: ${bestOrientation.name} (score: ${bestOrientation.score.toFixed(2)})`);
  console.log('Metrics:', bestOrientation.metrics);
  return bestOrientation;
}

// Align model to bed surface
function alignToBed(geometry) {
  geometry.computeBoundingBox();
  const boundingBox = geometry.boundingBox;
  
  // Move model so its bottom sits exactly on Y=0 (bed surface)
  const bottomY = boundingBox.min.y;
  geometry.translate(0, -bottomY, 0);
  
  return geometry;
}
function OverflowMaterial({ modelDimensions, printer }) {
  const scale = 0.01; // mm to Three.js units conversion
  
  // Convert printer bounds to Three.js scale
  const printerBounds = {
    x: printer.x * scale / 2, // half-width from center
    y: printer.y * scale,     // full height (model sits on bed)
    z: printer.z * scale / 2  // half-depth from center
  };

  // Create custom shader material
  const shaderRef = useRef();
  
  useEffect(() => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.printerBounds.value = new THREE.Vector3(
        printerBounds.x,
        printerBounds.y, 
        printerBounds.z
      );
    }
  }, [printerBounds.x, printerBounds.y, printerBounds.z]);

  return (
    <shaderMaterial
      ref={shaderRef}
      transparent
      side={THREE.DoubleSide}
      uniforms={{
        printerBounds: { value: new THREE.Vector3(printerBounds.x, printerBounds.y, printerBounds.z) },
        normalColor: { value: new THREE.Color('#e67e22') },
        overflowColor: { value: new THREE.Color('#ff4444') },
        gridScale: { value: 20.0 }
      }}
      vertexShader={`
        varying vec3 vWorldPosition;
        varying vec3 vNormal;
        
        void main() {
          vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `}
      fragmentShader={`
        uniform vec3 printerBounds;
        uniform vec3 normalColor;
        uniform vec3 overflowColor;
        uniform float gridScale;
        
        varying vec3 vWorldPosition;
        varying vec3 vNormal;
        
        void main() {
          // Check if current fragment is outside printer bounds
          bool overflowX = abs(vWorldPosition.x) > printerBounds.x;
          bool overflowY = vWorldPosition.y > printerBounds.y;
          bool overflowZ = abs(vWorldPosition.z) > printerBounds.z;
          bool isOverflow = overflowX || overflowY || overflowZ;
          
          vec3 color = normalColor;
          float alpha = 1.0;
          
          if (isOverflow) {
            // Create grid pattern for overflow areas
            vec2 grid = fract(vWorldPosition.xz * gridScale);
            float gridLine = step(0.05, grid.x) * step(0.05, grid.y) * 
                           step(grid.x, 0.95) * step(grid.y, 0.95);
            
            color = mix(overflowColor, normalColor * 0.3, gridLine);
            alpha = 0.7; // Make overflow areas semi-transparent
          }
          
          // Simple lighting
          float lighting = max(0.3, dot(vNormal, normalize(vec3(1.0, 1.0, 1.0))));
          color *= lighting;
          
          gl_FragColor = vec4(color, alpha);
        }
      `}
    />
  );
}

export function ModelLoader({ fileData, fileName, fileType, onDimensionsCalculated, printer, showOnBed = false }) {
  const meshRef = useRef();
  const [modelDimensions, setModelDimensions] = useState(null);

  useEffect(() => {
    if (!fileData || !meshRef.current) return;

    // Clear previous geometry
    if (meshRef.current.geometry) {
      meshRef.current.geometry.dispose();
    }

    let loader;
    let geometry;

    try {
      if (fileType === 'stl') {
        loader = new STLLoader();
        geometry = loader.parse(fileData);
      } else if (fileType === 'obj') {
        loader = new OBJLoader();
        const object = loader.parse(fileData);
        
        // Extract geometry from the first mesh in the object
        object.traverse((child) => {
          if (child.isMesh && !geometry) {
            geometry = child.geometry;
          }
        });
      }

      if (geometry) {
        // Center the geometry
        geometry.computeBoundingBox();
        const box = geometry.boundingBox;
        const center = box.getCenter(new THREE.Vector3());
        
        // Calculate original dimensions in millimeters (assuming the model is in mm)
        const originalSize = box.getSize(new THREE.Vector3());
        const originalDimensions = {
          x: originalSize.x,
          y: originalSize.y,
          z: originalSize.z
        };
        
        // Pass dimensions back to parent component
        if (onDimensionsCalculated) {
          onDimensionsCalculated(originalDimensions);
        }
        
        // Store dimensions locally for material shader
        setModelDimensions(originalDimensions);
        
        geometry.translate(-center.x, -center.y, -center.z);

        // Scale and position based on mode
        if (showOnBed && printer) {
          // Find optimal orientation for stability
          const optimalOrientation = findOptimalOrientation(geometry);
          console.log('Applying optimal orientation:', optimalOrientation);
          
          // Apply the optimal rotation using matrix transformation
          geometry.applyMatrix4(optimalOrientation.rotation);
          
          // Scale to real dimensions
          const printerScale = 0.01; // Convert mm to Three.js units
          geometry.scale(printerScale, printerScale, printerScale);
          
          // Align bottom of model to bed surface (Y=0)
          geometry = alignToBed(geometry);
          
          console.log('Model positioned on bed with optimal orientation');
        } else {
          // Default viewer mode - scale to fit in view (normalize to size ~3 units)
          const maxDim = Math.max(originalSize.x, originalSize.y, originalSize.z);
          const scale = 3 / maxDim;
          geometry.scale(scale, scale, scale);
        }

        // Compute normals if they don't exist
        if (!geometry.attributes.normal) {
          geometry.computeVertexNormals();
        }

        meshRef.current.geometry = geometry;
      }
    } catch (error) {
      console.error('Error loading model:', error);
    }

    // Cleanup function
    return () => {
      if (meshRef.current?.geometry && fileData) {
        meshRef.current.geometry.dispose();
      }
    };
  }, [fileData, fileType]);

  if (!fileData) {
    return null;
  }

  return (
    <mesh ref={meshRef} position={[0, 0, 0]} castShadow>
      {showOnBed && printer && modelDimensions ? (
        <OverflowMaterial 
          modelDimensions={modelDimensions}
          printer={printer}
        />
      ) : (
        <meshStandardMaterial 
          color={showOnBed ? "#e67e22" : "#e67e22"}
          roughness={0.5}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      )}
    </mesh>
  );
}
