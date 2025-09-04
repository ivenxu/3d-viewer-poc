import * as THREE from 'three';

export function OverflowIndicator({ modelDimensions, printer, visible = true }) {
  if (!visible || !modelDimensions || !printer) return null;

  // Convert mm to Three.js units
  const scale = 0.01;
  
  const modelSize = {
    x: modelDimensions.x,
    y: modelDimensions.y,
    z: modelDimensions.z
  };

  const printerSize = {
    x: printer.x,
    y: printer.y,
    z: printer.z
  };

  // Check which dimensions exceed printer bounds
  const exceedsX = modelSize.x > printerSize.x;
  const exceedsY = modelSize.y > printerSize.y;
  const exceedsZ = modelSize.z > printerSize.z;

  if (!exceedsX && !exceedsY && !exceedsZ) return null;

  const indicators = [];

  // X-axis overflow (width)
  if (exceedsX) {
    const overflowAmount = (modelSize.x - printerSize.x) * scale;
    const bedWidth = printerSize.x * scale;
    const modelHeight = modelSize.y * scale;
    const modelDepth = modelSize.z * scale;

    // Left side overflow
    indicators.push(
      <mesh 
        key="overflow-x-left" 
        position={[-(bedWidth/2 + overflowAmount/4), modelHeight/2, 0]}
      >
        <boxGeometry args={[overflowAmount/2, modelHeight, modelDepth]} />
        <meshStandardMaterial 
          color="#ff4444" 
          transparent 
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    );

    // Right side overflow
    indicators.push(
      <mesh 
        key="overflow-x-right" 
        position={[bedWidth/2 + overflowAmount/4, modelHeight/2, 0]}
      >
        <boxGeometry args={[overflowAmount/2, modelHeight, modelDepth]} />
        <meshStandardMaterial 
          color="#ff4444" 
          transparent 
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    );
  }

  // Z-axis overflow (depth)
  if (exceedsZ) {
    const overflowAmount = (modelSize.z - printerSize.z) * scale;
    const bedDepth = printerSize.z * scale;
    const modelHeight = modelSize.y * scale;
    const modelWidth = modelSize.x * scale;

    // Front overflow
    indicators.push(
      <mesh 
        key="overflow-z-front" 
        position={[0, modelHeight/2, -(bedDepth/2 + overflowAmount/4)]}
      >
        <boxGeometry args={[modelWidth, modelHeight, overflowAmount/2]} />
        <meshStandardMaterial 
          color="#ff4444" 
          transparent 
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    );

    // Back overflow
    indicators.push(
      <mesh 
        key="overflow-z-back" 
        position={[0, modelHeight/2, bedDepth/2 + overflowAmount/4]}
      >
        <boxGeometry args={[modelWidth, modelHeight, overflowAmount/2]} />
        <meshStandardMaterial 
          color="#ff4444" 
          transparent 
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    );
  }

  // Y-axis overflow (height)
  if (exceedsY) {
    const overflowAmount = (modelSize.y - printerSize.y) * scale;
    const bedHeight = printerSize.y * scale;
    const modelWidth = modelSize.x * scale;
    const modelDepth = modelSize.z * scale;

    indicators.push(
      <mesh 
        key="overflow-y-top" 
        position={[0, bedHeight + overflowAmount/2, 0]}
      >
        <boxGeometry args={[modelWidth, overflowAmount, modelDepth]} />
        <meshStandardMaterial 
          color="#ff4444" 
          transparent 
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    );
  }

  return <group>{indicators}</group>;
}
