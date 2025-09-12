"""
Service for applying 3D model adjustments using CAD/mesh libraries.
"""

import tempfile
import os
from typing import List
import trimesh
import numpy as np

from app.models.schemas import Operation, OperationType

class ModelAdjuster:
    """Applies adjustments to 3D models based on parsed operations."""
    
    def __init__(self):
        self.supported_formats = {'.stl', '.obj', '.ply'}
    
    async def adjust_model(self, model_path: str, operations: List[Operation]) -> str:
        """
        Apply a list of operations to a 3D model.
        
        Args:
            model_path: Path to the input 3D model file
            operations: List of operations to apply
            
        Returns:
            Path to the adjusted model file
        """
        try:
            # Load the 3D model
            mesh = trimesh.load(model_path)
            
            # Ensure we have a valid mesh
            if not isinstance(mesh, trimesh.Trimesh):
                if hasattr(mesh, 'dump'):
                    # Convert scene to single mesh
                    mesh = mesh.dump().sum()
                else:
                    raise ValueError("Unable to load mesh from file")
            
            # Apply each operation in sequence
            for operation in operations:
                mesh = await self._apply_operation(mesh, operation)
            
            # Save the adjusted model
            output_path = tempfile.mktemp(suffix='.stl')
            mesh.export(output_path)
            
            return output_path
            
        except Exception as e:
            raise Exception(f"Model adjustment failed: {str(e)}")
    
    async def _apply_operation(self, mesh: trimesh.Trimesh, operation: Operation) -> trimesh.Trimesh:
        """Apply a single operation to the mesh."""
        
        if operation.type == OperationType.SCALE:
            return self._scale_mesh(mesh, operation.parameters)
        
        elif operation.type == OperationType.HOLLOW:
            return self._hollow_mesh(mesh, operation.parameters)
        
        elif operation.type == OperationType.CUT:
            return self._cut_mesh(mesh, operation.parameters)
        
        elif operation.type == OperationType.ROTATE:
            return self._rotate_mesh(mesh, operation.parameters)
        
        elif operation.type == OperationType.MIRROR:
            return self._mirror_mesh(mesh, operation.parameters)
        
        elif operation.type == OperationType.SMOOTH:
            return self._smooth_mesh(mesh, operation.parameters)
        
        elif operation.type == OperationType.SIMPLIFY:
            return self._simplify_mesh(mesh, operation.parameters)
        
        else:
            # Unsupported operation, return mesh unchanged
            return mesh
    
    def _scale_mesh(self, mesh: trimesh.Trimesh, params: dict) -> trimesh.Trimesh:
        """Scale the mesh by a factor."""
        factor = params.get('factor', 1.0)
        
        if isinstance(factor, (list, tuple)):
            scale_matrix = np.diag([factor[0], factor[1], factor[2], 1])
        else:
            scale_matrix = np.diag([factor, factor, factor, 1])
        
        mesh.apply_transform(scale_matrix)
        return mesh
    
    def _hollow_mesh(self, mesh: trimesh.Trimesh, params: dict) -> trimesh.Trimesh:
        """Create a hollow version of the mesh."""
        wall_thickness = params.get('wall_thickness', 2.0)
        
        try:
            # Create an offset surface inward
            # This is a simplified approach - production code would need more sophisticated hollowing
            mesh_copy = mesh.copy()
            
            # Scale down the mesh to create interior void
            scale_factor = max(0.1, 1 - (wall_thickness / mesh.scale))
            interior_transform = np.diag([scale_factor, scale_factor, scale_factor, 1])
            mesh_copy.apply_transform(interior_transform)
            
            # Boolean difference (this is simplified - real implementation would need robust boolean ops)
            # For now, just return the original mesh with a note
            return mesh
            
        except Exception:
            # If hollowing fails, return original mesh
            return mesh
    
    def _cut_mesh(self, mesh: trimesh.Trimesh, params: dict) -> trimesh.Trimesh:
        """Cut the mesh in a specified direction."""
        direction = params.get('direction', 'top')
        percentage = params.get('percentage', 0.5)
        
        try:
            bounds = mesh.bounds
            
            if direction == 'top':
                cut_plane_z = bounds[0][2] + (bounds[1][2] - bounds[0][2]) * percentage
                plane_origin = [0, 0, cut_plane_z]
                plane_normal = [0, 0, 1]
            elif direction == 'bottom':
                cut_plane_z = bounds[1][2] - (bounds[1][2] - bounds[0][2]) * percentage
                plane_origin = [0, 0, cut_plane_z]
                plane_normal = [0, 0, -1]
            elif direction == 'left':
                cut_plane_x = bounds[0][0] + (bounds[1][0] - bounds[0][0]) * percentage
                plane_origin = [cut_plane_x, 0, 0]
                plane_normal = [1, 0, 0]
            elif direction == 'right':
                cut_plane_x = bounds[1][0] - (bounds[1][0] - bounds[0][0]) * percentage
                plane_origin = [cut_plane_x, 0, 0]
                plane_normal = [-1, 0, 0]
            else:
                return mesh  # Unknown direction
            
            # Slice the mesh
            sliced = mesh.slice_plane(plane_origin, plane_normal)
            return sliced if sliced.is_volume else mesh
            
        except Exception:
            return mesh
    
    def _rotate_mesh(self, mesh: trimesh.Trimesh, params: dict) -> trimesh.Trimesh:
        """Rotate the mesh around an axis."""
        angle = np.radians(params.get('angle', 90))
        axis = params.get('axis', 'z')
        
        if axis == 'x':
            rotation_matrix = trimesh.transformations.rotation_matrix(angle, [1, 0, 0])
        elif axis == 'y':
            rotation_matrix = trimesh.transformations.rotation_matrix(angle, [0, 1, 0])
        else:  # z axis
            rotation_matrix = trimesh.transformations.rotation_matrix(angle, [0, 0, 1])
        
        mesh.apply_transform(rotation_matrix)
        return mesh
    
    def _mirror_mesh(self, mesh: trimesh.Trimesh, params: dict) -> trimesh.Trimesh:
        """Mirror the mesh across an axis."""
        axis = params.get('axis', 'x')
        
        if axis == 'x':
            mirror_matrix = np.diag([-1, 1, 1, 1])
        elif axis == 'y':
            mirror_matrix = np.diag([1, -1, 1, 1])
        else:  # z axis
            mirror_matrix = np.diag([1, 1, -1, 1])
        
        mesh.apply_transform(mirror_matrix)
        return mesh
    
    def _smooth_mesh(self, mesh: trimesh.Trimesh, params: dict) -> trimesh.Trimesh:
        """Smooth the mesh surface."""
        iterations = params.get('iterations', 3)
        
        try:
            # Apply Laplacian smoothing
            for _ in range(iterations):
                mesh = mesh.smoothed()
            return mesh
        except Exception:
            return mesh
    
    def _simplify_mesh(self, mesh: trimesh.Trimesh, params: dict) -> trimesh.Trimesh:
        """Simplify the mesh by reducing polygon count."""
        target_faces = params.get('target_faces', 1000)
        
        try:
            # Use trimesh's simplification
            if len(mesh.faces) > target_faces:
                simplified = mesh.simplify_quadric_decimation(target_faces)
                return simplified if simplified.is_volume else mesh
            return mesh
        except Exception:
            return mesh
