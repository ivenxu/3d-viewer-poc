# Three.js Development Instructions

## Core Principles - Client-Side Responsibilities

Three.js should handle **lightweight, interactive, real-time tasks** only. Heavy computation belongs on the server.

### ✅ Client-Side (Three.js) Scope
- **Viewing & Preview**: STL/OBJ upload, visualization, orbit controls
- **Simple Mesh Operations**: scale, rotate, translate via Three.js transforms
- **Printer Bed Visualization**: GridHelper, AxesHelper, layout preview
- **UI Execution**: Execute server-provided instructions (`{type: "scale", axis: "z", factor: 0.5}`)
- **Quick Adjustments**: Uniform scaling, basic mesh positioning
- **Visual Overlays**: Rulers, annotations, dimension helpers
- **AI Guidance Display**: Highlight regions + show suggested actions

### ❌ **NOT** Client-Side
- Complex mesh operations (boolean ops, hole filling, manifold repair)
- Heavy mesh analysis or topology changes
- Natural language processing
- Mesh integrity operations

---

## Scene Setup

### Basic Scene Structure
```javascript
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

const setupScene = (canvas) => {
  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf0f0f0);

  // Camera - positioned for 3D printing perspective
  const camera = new THREE.PerspectiveCamera(
    45, 
    window.innerWidth / window.innerHeight, 
    0.1, 
    1000
  );
  camera.position.set(15, 15, 15);
  camera.lookAt(0, 0, 0);

  // Renderer
  const renderer = new THREE.WebGLRenderer({ 
    canvas, 
    antialias: true 
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Controls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  
  return { scene, camera, renderer, controls };
};
```

### Printer-Focused Environment
```javascript
const setupPrinterEnvironment = (scene) => {
  // Print bed grid (XZ plane)
  const gridSize = 200; // 200x200mm bed
  const gridDivisions = 20;
  
  const gridHelper = new THREE.GridHelper(
    gridSize, 
    gridDivisions, 
    0x666666, 
    0xcccccc
  );
  gridHelper.rotateX(Math.PI / 2); // Make it XZ plane
  scene.add(gridHelper);

  // Coordinate axes
  const axesHelper = new THREE.AxesHelper(50);
  scene.add(axesHelper);

  // Print bed boundaries (visual frame)
  const bedGeometry = new THREE.PlaneGeometry(gridSize, gridSize);
  const bedMaterial = new THREE.MeshBasicMaterial({ 
    color: 0xffffff, 
    transparent: true, 
    opacity: 0.1,
    side: THREE.DoubleSide 
  });
  const bedPlane = new THREE.Mesh(bedGeometry, bedMaterial);
  bedPlane.rotateX(-Math.PI / 2);
  bedPlane.position.y = -0.1; // Slightly below grid
  scene.add(bedPlane);

  // Lighting optimized for model inspection
  const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(50, 50, 25);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 2048;
  directionalLight.shadow.mapSize.height = 2048;
  scene.add(directionalLight);

  return { gridHelper, axesHelper, bedPlane };
};
```

## Model Loading and Display

### STL/OBJ Loading
```javascript
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';

const loadModel = async (file, scene) => {
  return new Promise((resolve, reject) => {
    const fileExtension = file.name.split('.').pop().toLowerCase();
    let loader;

    if (fileExtension === 'stl') {
      loader = new STLLoader();
    } else if (fileExtension === 'obj') {
      loader = new OBJLoader();
    } else {
      reject(new Error(`Unsupported file format: ${fileExtension}`));
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        if (fileExtension === 'stl') {
          const geometry = loader.parse(event.target.result);
          const material = new THREE.MeshPhongMaterial({ 
            color: 0x00ff88,
            shininess: 100,
            transparent: true,
            opacity: 0.9
          });
          const mesh = new THREE.Mesh(geometry, material);
          
          // Center and scale model appropriately
          centerModel(mesh);
          scene.add(mesh);
          resolve(mesh);
          
        } else if (fileExtension === 'obj') {
          const object = loader.parse(event.target.result);
          centerModel(object);
          scene.add(object);
          resolve(object);
        }
      } catch (error) {
        reject(error);
      }
    };

    reader.readAsArrayBuffer(file);
  });
};

const centerModel = (object) => {
  // Calculate bounding box
  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  
  // Center the model
  object.position.sub(center);
  
  // Place on print bed (Y=0)
  object.position.y = -box.min.y + object.position.y;
  
  // Auto-scale if too large for bed (200mm example)
  const size = box.getSize(new THREE.Vector3());
  const maxDimension = Math.max(size.x, size.z);
  if (maxDimension > 180) { // Leave 20mm margin
    const scale = 180 / maxDimension;
    object.scale.multiplyScalar(scale);
  }
};
```

## Client-Side Transformations

### Simple Transform Operations
```javascript
// Execute server-provided transformation instructions
const executeOperation = (mesh, operation) => {
  switch (operation.type) {
    case 'scale':
      if (operation.axis) {
        mesh.scale[operation.axis] *= operation.factor;
      } else {
        mesh.scale.multiplyScalar(operation.factor);
      }
      break;
      
    case 'rotate':
      const axis = operation.axis || 'y';
      const angle = THREE.MathUtils.degToRad(operation.angle || 90);
      
      if (axis === 'x') mesh.rotateX(angle);
      else if (axis === 'y') mesh.rotateY(angle);
      else if (axis === 'z') mesh.rotateZ(angle);
      break;
      
    case 'translate':
      mesh.position.add(new THREE.Vector3(
        operation.x || 0,
        operation.y || 0,
        operation.z || 0
      ));
      break;
      
    case 'mirror':
      if (operation.axis === 'x') mesh.scale.x *= -1;
      else if (operation.axis === 'y') mesh.scale.y *= -1;
      else if (operation.axis === 'z') mesh.scale.z *= -1;
      break;
      
    default:
      console.warn(`Unknown operation: ${operation.type}`);
  }
  
  // Ensure model stays on print bed
  ensureOnBed(mesh);
};

const ensureOnBed = (mesh) => {
  const box = new THREE.Box3().setFromObject(mesh);
  if (box.min.y < 0) {
    mesh.position.y += -box.min.y;
  }
};
```

### Multiple Object Management
```javascript
class PrintBedManager {
  constructor(scene) {
    this.scene = scene;
    this.models = [];
    this.selectedModel = null;
  }

  addModel(mesh, filename) {
    const modelData = {
      mesh,
      filename,
      id: Date.now(),
      originalPosition: mesh.position.clone()
    };
    
    this.models.push(modelData);
    this.selectModel(modelData.id);
    return modelData.id;
  }

  selectModel(id) {
    // Deselect previous
    if (this.selectedModel) {
      this.selectedModel.mesh.material.emissive.setHex(0x000000);
    }
    
    // Select new
    this.selectedModel = this.models.find(m => m.id === id);
    if (this.selectedModel) {
      this.selectedModel.mesh.material.emissive.setHex(0x222222);
    }
  }

  removeModel(id) {
    const modelIndex = this.models.findIndex(m => m.id === id);
    if (modelIndex !== -1) {
      const model = this.models[modelIndex];
      this.scene.remove(model.mesh);
      this.models.splice(modelIndex, 1);
      
      if (this.selectedModel?.id === id) {
        this.selectedModel = null;
      }
    }
  }

  arrangeModels() {
    // Simple grid arrangement
    const spacing = 25; // mm between models
    let x = 0, z = 0;
    
    this.models.forEach((model, index) => {
      model.mesh.position.x = x;
      model.mesh.position.z = z;
      
      x += spacing;
      if (x > 150) { // Wrap to next row
        x = 0;
        z += spacing;
      }
    });
  }
}
```

## Visual Helpers and Annotations

### Measurement Tools
```javascript
class MeasurementHelper {
  constructor(scene) {
    this.scene = scene;
    this.measurements = [];
  }

  addRuler(start, end, label) {
    const geometry = new THREE.BufferGeometry().setFromPoints([start, end]);
    const material = new THREE.LineBasicMaterial({ color: 0xff0000 });
    const line = new THREE.Line(geometry, material);
    
    // Add text label
    const loader = new THREE.FontLoader();
    loader.load('/fonts/helvetiker_regular.typeface.json', (font) => {
      const textGeometry = new THREE.TextGeometry(label, {
        font: font,
        size: 2,
        height: 0.1,
      });
      
      const textMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
      const textMesh = new THREE.Mesh(textGeometry, textMaterial);
      
      const midPoint = start.clone().add(end).multiplyScalar(0.5);
      textMesh.position.copy(midPoint);
      textMesh.lookAt(camera.position);
      
      this.scene.add(line);
      this.scene.add(textMesh);
      
      this.measurements.push({ line, text: textMesh });
    });
  }

  clearMeasurements() {
    this.measurements.forEach(({ line, text }) => {
      this.scene.remove(line);
      this.scene.remove(text);
    });
    this.measurements = [];
  }
}
```

### AI Suggestion Overlay
```javascript
class SuggestionOverlay {
  constructor(scene) {
    this.scene = scene;
    this.highlights = [];
  }

  highlightRegion(mesh, region, suggestion) {
    // Create highlight geometry based on region
    const highlightMaterial = new THREE.MeshBasicMaterial({
      color: 0xffff00,
      transparent: true,
      opacity: 0.3,
      depthTest: false
    });

    // Create bounding box highlight
    const box = new THREE.Box3().setFromObject(mesh);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    
    const highlightGeometry = new THREE.BoxGeometry(
      size.x * 1.1, 
      size.y * 1.1, 
      size.z * 1.1
    );
    
    const highlight = new THREE.Mesh(highlightGeometry, highlightMaterial);
    highlight.position.copy(center);
    
    this.scene.add(highlight);
    this.highlights.push({
      mesh: highlight,
      suggestion,
      targetMesh: mesh
    });

    // Add suggestion text
    this.addSuggestionText(center, suggestion);
  }

  addSuggestionText(position, text) {
    // Create HTML overlay for suggestion text
    const suggestionDiv = document.createElement('div');
    suggestionDiv.className = 'suggestion-overlay';
    suggestionDiv.textContent = text;
    suggestionDiv.style.position = 'absolute';
    suggestionDiv.style.background = 'rgba(0,0,0,0.8)';
    suggestionDiv.style.color = 'white';
    suggestionDiv.style.padding = '8px';
    suggestionDiv.style.borderRadius = '4px';
    suggestionDiv.style.pointerEvents = 'none';
    
    document.body.appendChild(suggestionDiv);
    
    // Position relative to 3D point
    const updatePosition = () => {
      const vector = position.clone().project(camera);
      const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
      const y = (vector.y * -0.5 + 0.5) * window.innerHeight;
      
      suggestionDiv.style.left = `${x}px`;
      suggestionDiv.style.top = `${y}px`;
    };
    
    // Update position in render loop
    return updatePosition;
  }

  clearHighlights() {
    this.highlights.forEach(({ mesh }) => {
      this.scene.remove(mesh);
    });
    this.highlights = [];
    
    // Remove HTML overlays
    document.querySelectorAll('.suggestion-overlay').forEach(el => {
      el.remove();
    });
  }
}
```

## React Three Fiber Integration

### Component Structure
```jsx
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Axes, Text } from '@react-three/drei';

const ThreeViewer = ({ models, operations, onModelSelect }) => {
  return (
    <Canvas
      camera={{ position: [15, 15, 15], fov: 45 }}
      shadows
      className="w-full h-full"
    >
      {/* Environment */}
      <PrinterBedEnvironment />
      
      {/* Models */}
      {models.map((model) => (
        <Model
          key={model.id}
          modelData={model}
          isSelected={model.id === selectedId}
          onSelect={() => onModelSelect(model.id)}
          operations={operations.filter(op => op.modelId === model.id)}
        />
      ))}
      
      {/* Controls */}
      <OrbitControls enableDamping dampingFactor={0.05} />
    </Canvas>
  );
};

const PrinterBedEnvironment = () => (
  <>
    <Grid
      args={[200, 20]}
      rotation={[Math.PI / 2, 0, 0]}
      position={[0, -0.1, 0]}
    />
    <Axes scale={50} />
    <ambientLight intensity={0.4} />
    <directionalLight
      position={[50, 50, 25]}
      intensity={0.8}
      castShadow
      shadow-mapSize={[2048, 2048]}
    />
  </>
);
```

## Performance Optimization

### LOD (Level of Detail)
```javascript
const createLODModel = (geometry) => {
  const lod = new THREE.LOD();
  
  // High detail (close)
  const highMaterial = new THREE.MeshPhongMaterial({ color: 0x00ff88 });
  const highMesh = new THREE.Mesh(geometry, highMaterial);
  lod.addLevel(highMesh, 0);
  
  // Medium detail
  const mediumGeometry = geometry.clone();
  mediumGeometry.mergeVertices();
  const mediumMesh = new THREE.Mesh(mediumGeometry, highMaterial);
  lod.addLevel(mediumMesh, 50);
  
  // Low detail (far)
  const lowGeometry = new THREE.BoxGeometry(1, 1, 1); // Simple box
  const lowMesh = new THREE.Mesh(lowGeometry, highMaterial);
  lod.addLevel(lowMesh, 200);
  
  return lod;
};
```

### Memory Management
```javascript
const disposeMesh = (mesh) => {
  if (mesh.geometry) {
    mesh.geometry.dispose();
  }
  
  if (mesh.material) {
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach(material => material.dispose());
    } else {
      mesh.material.dispose();
    }
  }
  
  // Remove from scene
  if (mesh.parent) {
    mesh.parent.remove(mesh);
  }
};
```

## Best Practices

1. **Keep it Lightweight**: Only handle visual operations on the client
2. **Server Communication**: Send complex operations to backend for processing
3. **Real-time Feedback**: Use Three.js for immediate visual feedback during user interactions
4. **Memory Management**: Dispose of geometries and materials when removing models
5. **Performance**: Use LOD for complex models, frustum culling for many objects
6. **User Experience**: Provide immediate visual feedback for all user actions
7. **Error Handling**: Gracefully handle file loading errors and display user-friendly messages

## Integration with Backend

```javascript
// Execute server-provided operation list
const executeServerOperations = async (modelId, operations) => {
  const model = findModelById(modelId);
  if (!model) return;
  
  for (const operation of operations) {
    if (operation.clientSide) {
      // Execute on client (lightweight operations)
      executeOperation(model.mesh, operation);
    } else {
      // Send to server for processing (heavy operations)
      const result = await sendToServer(model, operation);
      await updateModelFromServer(model, result);
    }
  }
};
```
