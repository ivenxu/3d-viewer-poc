"""
Service for processing natural language prompts into 3D model operations.
"""

import re
from typing import List, Dict, Any, Optional
from app.models.schemas import Operation, OperationType

class PromptProcessor:
    """Processes natural language prompts to extract 3D operations."""
    
    def __init__(self):
        self.operation_patterns = {
            OperationType.SCALE: [
                r"scale.*?(\d+(?:\.\d+)?)",
                r"resize.*?(\d+(?:\.\d+)?)",
                r"make.*?(\d+(?:\.\d+)?)\s*times\s*(bigger|larger|smaller)",
                r"increase.*?size.*?(\d+(?:\.\d+)?)",
                r"decrease.*?size.*?(\d+(?:\.\d+)?)"
            ],
            OperationType.HOLLOW: [
                r"hollow",
                r"make.*?hollow",
                r"remove.*?inside",
                r"create.*?shell",
                r"wall.*?thickness.*?(\d+(?:\.\d+)?)"
            ],
            OperationType.CUT: [
                r"cut.*?(top|bottom|left|right|front|back)",
                r"slice.*?(at|through)",
                r"remove.*?(part|section)",
                r"trim"
            ],
            OperationType.ROTATE: [
                r"rotate.*?(\d+(?:\.\d+)?)\s*degrees?",
                r"turn.*?(\d+(?:\.\d+)?)",
                r"spin.*?(\d+(?:\.\d+)?)"
            ],
            OperationType.MIRROR: [
                r"mirror",
                r"flip.*?(horizontal|vertical|x|y|z)",
                r"reflect"
            ],
            OperationType.SMOOTH: [
                r"smooth",
                r"soften",
                r"round.*?edges",
                r"less.*?sharp"
            ],
            OperationType.SIMPLIFY: [
                r"simplify",
                r"reduce.*?complexity",
                r"fewer.*?polygons",
                r"lower.*?detail"
            ]
        }
    
    async def process_prompt(self, prompt: str, operation_type: Optional[str] = None) -> List[Operation]:
        """
        Process a natural language prompt to extract operations.
        
        Args:
            prompt: Natural language description
            operation_type: Optional hint for operation type
            
        Returns:
            List of operations to perform
        """
        prompt_lower = prompt.lower()
        operations = []
        
        # If specific operation type is provided, focus on that
        if operation_type:
            try:
                op_type = OperationType(operation_type.lower())
                operation = self._extract_operation(prompt_lower, op_type)
                if operation:
                    operations.append(operation)
            except ValueError:
                pass  # Invalid operation type, fall back to general parsing
        
        # General parsing for all operation types
        if not operations:
            for op_type in OperationType:
                operation = self._extract_operation(prompt_lower, op_type)
                if operation:
                    operations.append(operation)
        
        # If no operations found, try to provide a default based on common keywords
        if not operations:
            operations = self._extract_fallback_operations(prompt_lower)
        
        return operations
    
    def _extract_operation(self, prompt: str, op_type: OperationType) -> Optional[Operation]:
        """Extract a specific operation type from the prompt."""
        patterns = self.operation_patterns.get(op_type, [])
        
        for pattern in patterns:
            match = re.search(pattern, prompt)
            if match:
                parameters = self._extract_parameters(prompt, op_type, match)
                return Operation(
                    type=op_type,
                    parameters=parameters,
                    confidence=0.8,  # TODO: Implement proper confidence scoring
                    description=f"Extracted from: '{prompt}'"
                )
        
        return None
    
    def _extract_parameters(self, prompt: str, op_type: OperationType, match: re.Match) -> Dict[str, Any]:
        """Extract parameters for a specific operation."""
        parameters = {}
        
        if op_type == OperationType.SCALE:
            if match.groups():
                scale_factor = float(match.group(1))
                if "smaller" in prompt or "decrease" in prompt:
                    scale_factor = 1 / scale_factor if scale_factor > 1 else scale_factor
                parameters = {"factor": scale_factor}
            else:
                parameters = {"factor": 1.5}  # Default scale
                
        elif op_type == OperationType.HOLLOW:
            thickness = 2.0  # Default thickness in mm
            if match.groups():
                thickness = float(match.group(1))
            parameters = {"wall_thickness": thickness}
            
        elif op_type == OperationType.CUT:
            direction = "top"
            if match.groups():
                direction = match.group(1)
            parameters = {"direction": direction, "percentage": 0.5}
            
        elif op_type == OperationType.ROTATE:
            angle = 90.0  # Default rotation
            if match.groups():
                angle = float(match.group(1))
            parameters = {"angle": angle, "axis": "z"}
            
        elif op_type == OperationType.MIRROR:
            axis = "x"
            if "vertical" in prompt or "y" in prompt:
                axis = "y"
            elif "z" in prompt:
                axis = "z"
            parameters = {"axis": axis}
            
        elif op_type == OperationType.SMOOTH:
            parameters = {"iterations": 3, "factor": 0.5}
            
        elif op_type == OperationType.SIMPLIFY:
            parameters = {"target_faces": 1000, "preserve_boundaries": True}
        
        return parameters
    
    def _extract_fallback_operations(self, prompt: str) -> List[Operation]:
        """Provide fallback operations when no specific patterns match."""
        operations = []
        
        # Look for numeric values that might indicate scaling
        numbers = re.findall(r'\d+(?:\.\d+)?', prompt)
        if numbers:
            # Assume first number is a scale factor
            factor = float(numbers[0])
            if factor > 10:  # Likely a percentage
                factor = factor / 100
            
            operations.append(Operation(
                type=OperationType.SCALE,
                parameters={"factor": factor},
                confidence=0.3,
                description="Inferred scale operation from numeric value"
            ))
        
        # Generic operations based on keywords
        if any(word in prompt for word in ["fix", "repair", "improve"]):
            operations.append(Operation(
                type=OperationType.SMOOTH,
                parameters={"iterations": 2, "factor": 0.3},
                confidence=0.4,
                description="Inferred smoothing for repair/improvement"
            ))
        
        return operations
