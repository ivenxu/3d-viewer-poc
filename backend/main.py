from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import tempfile
import os
import trimesh
from typing import Dict, Any

app = FastAPI(
    title="3D Model Analysis API",
    description="Backend service for analyzing 3D models with trimesh",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],              # Allow all origins - security handled by auth
    allow_credentials=False,          # Must be False when using allow_origins=["*"]
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "3D Model Analysis API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/analyze")
async def analyze_model(file: UploadFile = File(...)) -> Dict[str, Any]:
    try:
        if not file.filename.lower().endswith('.stl'):
            raise HTTPException(status_code=400, detail="Only STL files are supported")
        
        with tempfile.NamedTemporaryFile(delete=False, suffix='.stl') as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_file_path = temp_file.name
        
        try:
            mesh = trimesh.load(temp_file_path)
            
            if not isinstance(mesh, trimesh.Trimesh):
                if hasattr(mesh, 'dump'):
                    mesh = mesh.dump().sum()
                else:
                    raise ValueError("Unable to load mesh from file")
            
            analysis_result = {
                "filename": file.filename,
                "is_watertight": mesh.is_watertight,
                "is_valid": mesh.is_valid,
                "volume": float(mesh.volume) if mesh.is_watertight else None,
                "surface_area": float(mesh.area),
                "vertices_count": len(mesh.vertices),
                "faces_count": len(mesh.faces),
                "bounds": {
                    "min": mesh.bounds[0].tolist(),
                    "max": mesh.bounds[1].tolist()
                },
                "center_mass": mesh.center_mass.tolist(),
                "extents": mesh.extents.tolist()
            }
            
            if mesh.is_watertight:
                analysis_result["convex_hull_volume"] = float(mesh.convex_hull.volume)
                analysis_result["is_convex"] = mesh.is_convex
            
            os.unlink(temp_file_path)
            
            return {
                "success": True,
                "message": "Analysis completed successfully",
                "analysis": analysis_result
            }
            
        except Exception as e:
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
            raise HTTPException(status_code=500, detail=f"Analysis error: {str(e)}")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
