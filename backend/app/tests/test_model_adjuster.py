"""
Unit tests for the model adjuster service.
"""

import pytest
import tempfile
import os
import numpy as np
from unittest.mock import Mock, patch

from app.services.model_adjuster import ModelAdjuster
from app.models.schemas import Operation, OperationType

@pytest.fixture
def adjuster():
    return ModelAdjuster()

@pytest.fixture
def mock_mesh():
    """Create a mock trimesh object for testing."""
    mesh = Mock()
    mesh.bounds = np.array([[0, 0, 0], [10, 10, 10]])
    mesh.scale = 10.0
    mesh.copy.return_value = Mock()
    mesh.apply_transform = Mock()
    mesh.export = Mock()
    mesh.smoothed.return_value = Mock()
    mesh.simplify_quadric_decimation.return_value = Mock()
    mesh.slice_plane.return_value = Mock()
    mesh.is_volume = True
    mesh.faces = np.array([[0, 1, 2]] * 1000)  # Mock 1000 faces
    return mesh

@pytest.mark.asyncio
async def test_scale_operation(adjuster, mock_mesh):
    """Test scaling operation."""
    operation = Operation(
        type=OperationType.SCALE,
        parameters={"factor": 2.0}
    )
    
    result = await adjuster._apply_operation(mock_mesh, operation)
    
    # Verify transform was applied
    mock_mesh.apply_transform.assert_called_once()
    call_args = mock_mesh.apply_transform.call_args[0][0]
    # Check if it's a scale matrix (2.0 on diagonal)
    expected = np.diag([2.0, 2.0, 2.0, 1.0])
    np.testing.assert_array_almost_equal(call_args, expected)

@pytest.mark.asyncio
async def test_rotation_operation(adjuster, mock_mesh):
    """Test rotation operation."""
    operation = Operation(
        type=OperationType.ROTATE,
        parameters={"angle": 90.0, "axis": "z"}
    )
    
    result = await adjuster._apply_operation(mock_mesh, operation)
    
    # Verify transform was applied
    mock_mesh.apply_transform.assert_called_once()

@pytest.mark.asyncio
async def test_mirror_operation(adjuster, mock_mesh):
    """Test mirror operation."""
    operation = Operation(
        type=OperationType.MIRROR,
        parameters={"axis": "x"}
    )
    
    result = await adjuster._apply_operation(mock_mesh, operation)
    
    # Verify transform was applied
    mock_mesh.apply_transform.assert_called_once()
    call_args = mock_mesh.apply_transform.call_args[0][0]
    # Check if it's a mirror matrix (-1 on x-axis)
    expected = np.diag([-1.0, 1.0, 1.0, 1.0])
    np.testing.assert_array_almost_equal(call_args, expected)

@pytest.mark.asyncio
async def test_smooth_operation(adjuster, mock_mesh):
    """Test smoothing operation."""
    operation = Operation(
        type=OperationType.SMOOTH,
        parameters={"iterations": 3}
    )
    
    result = await adjuster._apply_operation(mock_mesh, operation)
    
    # Verify smoothing was called
    assert mock_mesh.smoothed.call_count == 3

@pytest.mark.asyncio
async def test_simplify_operation(adjuster, mock_mesh):
    """Test simplification operation."""
    operation = Operation(
        type=OperationType.SIMPLIFY,
        parameters={"target_faces": 500}
    )
    
    result = await adjuster._apply_operation(mock_mesh, operation)
    
    # Verify simplification was called
    mock_mesh.simplify_quadric_decimation.assert_called_once_with(500)

@pytest.mark.asyncio
@patch('trimesh.load')
async def test_adjust_model_workflow(mock_load, adjuster, mock_mesh):
    """Test the complete model adjustment workflow."""
    # Setup
    mock_load.return_value = mock_mesh
    
    # Create a temporary file
    with tempfile.NamedTemporaryFile(suffix='.stl', delete=False) as temp_file:
        temp_file.write(b"mock stl data")
        temp_file_path = temp_file.name
    
    operations = [
        Operation(type=OperationType.SCALE, parameters={"factor": 2.0}),
        Operation(type=OperationType.ROTATE, parameters={"angle": 90.0, "axis": "z"})
    ]
    
    try:
        # Test
        result_path = await adjuster.adjust_model(temp_file_path, operations)
        
        # Verify
        mock_load.assert_called_once_with(temp_file_path)
        assert mock_mesh.export.called
        assert os.path.exists(result_path)
        
        # Clean up result file
        os.unlink(result_path)
        
    finally:
        # Clean up input file
        os.unlink(temp_file_path)

@pytest.mark.asyncio
async def test_unsupported_operation(adjuster, mock_mesh):
    """Test handling of unsupported operations."""
    # Create operation with invalid type (this would normally not pass validation)
    operation = Mock()
    operation.type = "unsupported_operation"
    operation.parameters = {}
    
    result = await adjuster._apply_operation(mock_mesh, operation)
    
    # Should return the mesh unchanged
    assert result == mock_mesh
