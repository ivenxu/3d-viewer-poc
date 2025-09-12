# Project Instructions for GitHub Copilot

This repository contains **two main components**: a **frontend** and a **backend**.  
Copilot should always respect the separation of responsibilities between them.  

---

## 🖥️ Frontend (`/frontend`)
- Framework: **Next.js (React-based)**
- Styling: **TailwindCSS + ShadCN UI**
- 3D: **Three.js**

### Scope
- File upload (STL, OBJ).
- Real-time **3D viewer** (rotate, zoom, pan).
- **Basic mesh transforms** (scale, rotate, translate).
- **Printer bed visualization** using `GridHelper` and `AxesHelper`.
- **Preview of AI/server recommendations** (highlight + overlay actions).
- **Lightweight adjustments**: rulers, annotations, basic placement, mixing multiple meshes visually.
- **Executes actions** returned by backend in structured format (e.g. `{ "type": "scale", "axis": "z", "factor": 0.5 }`).

### Notes
- Frontend should NOT attempt heavy mesh computation or NLP.
- Focus on **interactivity and visualization**, not geometry repair.

---

## ⚙️ Backend (`/backend`)
- Language: **Python**
- Framework: **FastAPI**
- Libraries: `trimesh`, `pymeshlab`, `build123d`, `openai` (for NLP).

### Scope
- **NLP interpretation** of natural language prompts → structured mesh operations.
- **Heavy mesh operations**:
  - Boolean ops (union, subtract, intersect).
  - Mesh repair (manifold fixes, hole filling).
  - Thickness analysis, decimation, remeshing.
- **Printer-aware analysis**: auto-scaling, fit check, supports needed.
- **Model search & recommendation** (if connected to external libraries).
- **Canonical source of truth**: backend stores the authoritative model state.

### Notes
- Backend may return either:
  - **Updated mesh files** for client download/preview.
  - **Operation instructions** for client execution.
- Backend is responsible for **analysis and integrity**; frontend is responsible for **interaction and display**.

---

## 🔄 Collaboration Flow
1. User uploads model via frontend.
2. Frontend sends model to backend if **heavy ops/analysis** needed.
3. Backend processes and returns:
   - Action instructions (`{ type, params }`) → executed client-side, OR
   - Updated model file (STL/OBJ/GLTF) → displayed client-side.
4. Frontend previews, lets user adjust, and prepares for printing/sharing.

---

## 📝 Guidance for Copilot
- If editing files in `/frontend`, **only suggest React/Three.js/Tailwind solutions**.
- If editing files in `/backend`, **only suggest Python mesh/NLP solutions**.
- If editing this root or cross-cutting docs, keep separation in mind and **do not mix frontend and backend concerns**.
