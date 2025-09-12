# 3D Viewer PoC - Development Instructions

This is a full-stack application for prompt-based 3D model adjustments with clear client-server separation.

## Architecture Overview

- **Frontend**: Next.js 15 + React Three Fiber + Tailwind CSS (lightweight viewing & UI)
- **Backend**: FastAPI + Trimesh + NumPy (heavy 3D processing & NLP)
- **Shared**: Common types and utilities

## Technology-Specific Instructions

For detailed development guidelines, refer to the specific instruction files:

### Frontend Development
- **[React Instructions](./react.instructions.md)** - React components, hooks, and patterns
- **[Three.js Instructions](./threejs.instructions.md)** - 3D visualization and client-side operations
- **[Tailwind + shadcn/ui Instructions](./tailwind-shadcn.instructions.md)** - Styling and UI components

### Backend Development
- **[Python Instructions](./python.instructions.md)** - FastAPI, Trimesh, and 3D processing

### General Guidelines
- **[Overall Instructions](./overall.instructions.md)** - Project architecture and client-server separation principles

## Key Principles

### Client-Server Separation
- **Client (Three.js/React)**: Lightweight operations (viewing, simple transforms, UI execution)
- **Server (Python/FastAPI)**: Heavy computation (NLP, complex mesh operations, file processing)

### Development Workflow
1. Follow the architecture guidelines in `overall.instructions.md`
2. Use technology-specific patterns from the relevant instruction files
3. Maintain clear separation between client and server responsibilities
4. Test both frontend and backend independently

## Quick Start
```bash
# Frontend
cd frontend && npm run dev

# Backend  
cd backend && python -m uvicorn app.main:app --reload
```

Always refer to the specific technology instruction files for detailed implementation patterns and best practices.
