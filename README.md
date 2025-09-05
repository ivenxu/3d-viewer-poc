# 3D Viewer POC

A front-end proof of concept for a comprehensive 3D mesh processing project, designed to handle existing 3D objects prior to 3D printing.

## Project Background

This POC serves as the foundation for a larger 3D mesh processing system that will eventually support:

### Main Use Cases (Future Vision)
- **Printer-aware scaling & arrangement** - Automatically adapt models to fit specific printer specifications
- **Prompt-based adjustments (AI agent layer)** - Allow users to modify models through natural language commands
- **Variation Generator (Parametric)** - Create model variations based on parametric inputs
- **Re-arrange or group on bed** - Optimize multiple object placement for efficient printing

## Current POC Implementation

This proof of concept progressively verifies key concepts through focused implementations:

### ✅ Web Upload + Viewer
**Tech Stack:** Next.js + Three.js + React-Three-Fiber
- Upload `.stl` / `.obj` files
- Real-time browser rendering with interactive 3D viewer
- **Proves:** Users can see their models online with full 3D interaction

### 🔄 Printer-aware Scaling (Next Phase)
- Store printer bed specifications (JSON of X, Y, Z limits)
- Auto-resize models that exceed bed dimensions
- **Proves:** Scale logic is simple and useful for real-world applications

### 🔄 Bed Placement Simulator (Future Phase)
- Virtual printer plate visualization
- Interactive object placement system
- Auto-center and auto-rotate based on bounding-box optimization
- **Proves:** Arrangement advice and spatial optimization concepts

## Features Implemented

- **3D File Upload:** Support for STL and OBJ formats
- **Interactive 3D Viewer:** Mouse-controlled orbit, pan, and zoom
- **Spatial Reference System:**
  - XZ grid plane for base reference
  - Built-in AxesHelper (RGB coordinate system)
  - Y-axis ruler with measurements
- **Responsive UI:** TailwindCSS + shadcn/ui components
- **Error Handling:** Graceful file loading and display error management

## Tech Stack

- **Framework:** Next.js 15 with App Router
- **3D Engine:** Three.js with React-Three-Fiber
- **3D Helpers:** @react-three/drei
- **UI Components:** TailwindCSS + shadcn/ui
- **File Processing:** three-stdlib (STL/OBJ loaders)

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

```
├── .github/                    # GitHub Copilot instructions
│   ├── reactjs.instructions.md
│   ├── tailwind-shadcn.instructions.md
│   └── threejs.instructions.md
├── components/
│   ├── 3d/                     # Three.js components
│   │   ├── three-viewer.js
│   │   ├── model-loader.js
│   │   ├── bed-simulator.js
│   │   └── printer-bed.js
│   ├── ui/                     # shadcn/ui components
│   └── file-upload.js
├── app/                        # Next.js App Router
└── lib/                        # Utilities
```

## Development Philosophy

This POC follows a **progressive verification** approach:
1. **Start simple** - Basic file upload and viewing
2. **Add complexity incrementally** - Each phase proves specific concepts
3. **Focus on user value** - Every feature addresses real 3D printing workflow needs
4. **Maintain flexibility** - Architecture supports future AI and parametric features

## Next Steps

1. **Printer Specifications Integration** - JSON-based printer bed definitions
2. **Auto-scaling Logic** - Implement model-to-bed size optimization
3. **Virtual Bed Placement** - Interactive printer bed simulation
4. **Multi-object Support** - Handle multiple models simultaneously
5. **AI Integration Layer** - Prepare architecture for prompt-based adjustments
