"""
Unit tests for the prompt processor service.
"""

import pytest
from app.services.prompt_processor import PromptProcessor
from app.models.schemas import OperationType

@pytest.fixture
def processor():
    return PromptProcessor()

@pytest.mark.asyncio
async def test_scale_operation_extraction(processor):
    """Test extraction of scale operations from prompts."""
    prompts = [
        "scale by 2",
        "make it 3 times bigger",
        "resize to 0.5",
        "increase size by 1.5"
    ]
    
    for prompt in prompts:
        operations = await processor.process_prompt(prompt)
        assert len(operations) > 0
        assert operations[0].type == OperationType.SCALE
        assert "factor" in operations[0].parameters

@pytest.mark.asyncio
async def test_hollow_operation_extraction(processor):
    """Test extraction of hollow operations from prompts."""
    prompts = [
        "make it hollow",
        "create a shell with 2mm walls",
        "hollow out the inside",
        "wall thickness 5mm"
    ]
    
    for prompt in prompts:
        operations = await processor.process_prompt(prompt)
        assert len(operations) > 0
        assert operations[0].type == OperationType.HOLLOW
        assert "wall_thickness" in operations[0].parameters

@pytest.mark.asyncio
async def test_rotation_operation_extraction(processor):
    """Test extraction of rotation operations from prompts."""
    prompts = [
        "rotate 90 degrees",
        "turn 45 degrees",
        "spin 180 degrees"
    ]
    
    for prompt in prompts:
        operations = await processor.process_prompt(prompt)
        assert len(operations) > 0
        assert operations[0].type == OperationType.ROTATE
        assert "angle" in operations[0].parameters

@pytest.mark.asyncio
async def test_multiple_operations(processor):
    """Test extraction of multiple operations from a single prompt."""
    prompt = "scale by 2 and rotate 90 degrees then make it hollow"
    operations = await processor.process_prompt(prompt)
    
    assert len(operations) >= 2
    operation_types = [op.type for op in operations]
    assert OperationType.SCALE in operation_types
    assert OperationType.ROTATE in operation_types

@pytest.mark.asyncio
async def test_fallback_operations(processor):
    """Test fallback operations for unclear prompts."""
    prompt = "improve the model quality"
    operations = await processor.process_prompt(prompt)
    
    assert len(operations) > 0
    # Should default to smoothing for improvement requests
    assert operations[0].type == OperationType.SMOOTH

@pytest.mark.asyncio
async def test_empty_prompt(processor):
    """Test handling of empty or invalid prompts."""
    operations = await processor.process_prompt("")
    # Should return empty list or fallback operation
    assert isinstance(operations, list)
