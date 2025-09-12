"""Pytest configuration and fixtures."""
import sys
import os
from pathlib import Path

# Add the backend directory to Python path for imports
backend_dir = Path(__file__).parent.parent.parent
sys.path.insert(0, str(backend_dir))

# Ensure the app module can be imported
if str(backend_dir) not in sys.path:
    sys.path.append(str(backend_dir))
