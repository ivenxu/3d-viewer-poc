#!/usr/bin/env python3
"""
Test script for the FastAPI /analyze endpoint
"""

import requests
import io
import struct

def create_simple_stl():
    """Create a simple triangle STL file in memory"""
    # STL header (80 bytes)
    header = b'Simple Triangle STL' + b'\x00' * (80 - 19)
    
    # Number of triangles (4 bytes)
    num_triangles = struct.pack('<I', 1)
    
    # Triangle data (50 bytes per triangle)
    # Normal vector (3 floats)
    normal = struct.pack('<fff', 0.0, 0.0, 1.0)
    
    # Vertices (3 vertices × 3 floats each)
    vertex1 = struct.pack('<fff', 0.0, 0.0, 0.0)
    vertex2 = struct.pack('<fff', 1.0, 0.0, 0.0)
    vertex3 = struct.pack('<fff', 0.5, 1.0, 0.0)
    
    # Attribute byte count (2 bytes)
    attribute = struct.pack('<H', 0)
    
    triangle = normal + vertex1 + vertex2 + vertex3 + attribute
    
    return header + num_triangles + triangle

def test_analyze_endpoint():
    """Test the /analyze endpoint with a simple STL"""
    try:
        # Create a simple STL file
        stl_data = create_simple_stl()
        
        # Prepare the file for upload
        files = {'file': ('test_triangle.stl', io.BytesIO(stl_data), 'application/octet-stream')}
        
        # Make the request
        response = requests.post('http://localhost:8000/analyze', files=files)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 200:
            analysis = response.json()['analysis']
            print(f"\nAnalysis Results:")
            print(f"  Filename: {analysis['filename']}")
            print(f"  Is Watertight: {analysis['is_watertight']}")
            print(f"  Is Valid: {analysis['is_valid']}")
            print(f"  Vertices: {analysis['vertices_count']}")
            print(f"  Faces: {analysis['faces_count']}")
            print(f"  Surface Area: {analysis['surface_area']:.6f}")
            print(f"  Bounds: {analysis['bounds']}")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_analyze_endpoint()
