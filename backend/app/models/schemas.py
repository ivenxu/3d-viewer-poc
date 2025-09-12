"""
Pydantic models for API request/response schemas.
"""

from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from enum import Enum

class OperationType(str, Enum):
    """Supported 3D model operations."""
    SCALE = "scale"
    HOLLOW = "hollow"
    CUT = "cut"
    MERGE = "merge"
    ROTATE = "rotate"
    TRANSLATE = "translate"
    MIRROR = "mirror"
    SMOOTH = "smooth"
    SUBDIVIDE = "subdivide"
    SIMPLIFY = "simplify"

class Operation(BaseModel):
    """Individual 3D model operation."""
    type: OperationType
    parameters: Dict[str, Any]
    confidence: Optional[float] = None
    description: Optional[str] = None

class PromptRequest(BaseModel):
    """Request for parsing a natural language prompt."""
    prompt: str
    context: Optional[str] = None
    operation_type: Optional[OperationType] = None

class ModelAdjustmentResponse(BaseModel):
    """Response for model adjustment operations."""
    success: bool
    message: str
    operations_applied: List[Operation]
    model_data: Optional[bytes] = None
    original_filename: Optional[str] = None
    processing_time: Optional[float] = None

class OperationStatus(BaseModel):
    """Status of an operation."""
    operation_id: str
    status: str  # "pending", "processing", "completed", "failed"
    progress: Optional[float] = None
    error_message: Optional[str] = None
    created_at: str
    updated_at: str

class ParsedPromptResponse(BaseModel):
    """Response for prompt parsing."""
    success: bool
    prompt: str
    parsed_operations: List[Operation]
    confidence: float
    suggestions: Optional[List[str]] = None

class ModelInfo(BaseModel):
    """Information about a 3D model."""
    filename: str
    format: str
    vertices: Optional[int] = None
    faces: Optional[int] = None
    bounding_box: Optional[Dict[str, float]] = None
    volume: Optional[float] = None
