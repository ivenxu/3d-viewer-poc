"""
API routes for 3D model adjustments.
"""

from fastapi import APIRouter, HTTPException, UploadFile, File
from typing import Optional
import tempfile
import os

from app.models.schemas import (
    PromptRequest, 
    ModelAdjustmentResponse, 
    OperationStatus
)
from app.services.prompt_processor import PromptProcessor
from app.services.model_adjuster import ModelAdjuster

router = APIRouter()

# Initialize services
prompt_processor = PromptProcessor()
model_adjuster = ModelAdjuster()

@router.post("/adjust-model", response_model=ModelAdjustmentResponse)
async def adjust_model(
    file: UploadFile = File(...),
    prompt: str = "",
    operation_type: Optional[str] = None
):
    """
    Adjust a 3D model based on natural language prompt.
    
    Args:
        file: 3D model file (STL, OBJ, PLY)
        prompt: Natural language description of desired adjustments
        operation_type: Optional specific operation type
    
    Returns:
        Adjusted model file and operation details
    """
    try:
        # Validate file type
        allowed_extensions = {'.stl', '.obj', '.ply'}
        file_extension = os.path.splitext(file.filename)[1].lower()
        
        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"Unsupported file type. Allowed: {allowed_extensions}"
            )
        
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_extension) as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_file_path = temp_file.name
        
        try:
            # Process the prompt to extract operations
            operations = await prompt_processor.process_prompt(prompt, operation_type)
            
            # Apply adjustments to the model
            adjusted_model_path = await model_adjuster.adjust_model(
                temp_file_path, operations
            )
            
            # Read the adjusted model
            with open(adjusted_model_path, 'rb') as f:
                adjusted_content = f.read()
            
            # Clean up temporary files
            os.unlink(temp_file_path)
            os.unlink(adjusted_model_path)
            
            return ModelAdjustmentResponse(
                success=True,
                message="Model adjusted successfully",
                operations_applied=operations,
                model_data=adjusted_content,
                original_filename=file.filename
            )
            
        except Exception as e:
            # Clean up on error
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
            raise HTTPException(status_code=500, detail=f"Processing error: {str(e)}")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")

@router.post("/parse-prompt")
async def parse_prompt(request: PromptRequest):
    """
    Parse a natural language prompt to extract 3D operations.
    
    Args:
        request: Contains the prompt text
    
    Returns:
        Parsed operations without applying them
    """
    try:
        operations = await prompt_processor.process_prompt(request.prompt)
        
        return {
            "success": True,
            "prompt": request.prompt,
            "parsed_operations": operations,
            "confidence": 0.85  # TODO: Implement confidence scoring
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Parsing error: {str(e)}")

@router.get("/operations")
async def get_supported_operations():
    """
    Get list of supported 3D model operations.
    """
    return {
        "operations": [
            "scale",
            "hollow",
            "cut",
            "merge",
            "rotate",
            "translate",
            "mirror",
            "smooth",
            "subdivide",
            "simplify"
        ],
        "formats": ["STL", "OBJ", "PLY"]
    }
