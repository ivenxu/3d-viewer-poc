# 3D Model Adjustment Backend

Python FastAPI backend service for prompt-based 3D model transformations.

## Features

- **Natural Language Processing**: Convert text prompts into 3D operations
- **Multiple 3D Operations**: Scale, hollow, cut, rotate, mirror, smooth, simplify
- **File Format Support**: STL, OBJ, PLY
- **RESTful API**: Clean API endpoints for frontend integration
- **Async Processing**: Non-blocking operations for better performance

## Installation

1. Create a Python virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Server

### Development
```bash
cd backend
python -m app.main
```

The server will be available at `http://localhost:8000`

### Production
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## API Endpoints

### Core Endpoints

- `POST /api/v1/adjust-model` - Upload a 3D model and prompt for adjustments
- `POST /api/v1/parse-prompt` - Parse a text prompt without applying operations
- `GET /api/v1/operations` - Get list of supported operations

### Health Check
- `GET /` - Basic status
- `GET /health` - Health check endpoint

## API Usage Examples

### Adjust a 3D Model
```python
import requests

# Upload file and prompt
files = {'file': open('model.stl', 'rb')}
data = {'prompt': 'scale by 2 and make hollow with 2mm walls'}

response = requests.post(
    'http://localhost:8000/api/v1/adjust-model',
    files=files,
    data=data
)
```

### Parse a Prompt
```python
import requests

response = requests.post(
    'http://localhost:8000/api/v1/parse-prompt',
    json={'prompt': 'rotate 45 degrees and smooth the surface'}
)
print(response.json())
```

## Supported Operations

| Operation | Description | Example Prompts |
|-----------|-------------|-----------------|
| Scale | Resize model | "scale by 2", "make 50% smaller" |
| Hollow | Create hollow interior | "make hollow", "2mm wall thickness" |
| Cut | Remove parts | "cut the top", "slice in half" |
| Rotate | Rotate around axis | "rotate 90 degrees", "turn upside down" |
| Mirror | Flip across axis | "mirror horizontally", "flip on x-axis" |
| Smooth | Smooth surface | "smooth the surface", "round the edges" |
| Simplify | Reduce polygons | "simplify", "fewer polygons" |

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application entry point
│   ├── api/v1/routes.py     # API route definitions
│   ├── models/schemas.py    # Pydantic data models
│   ├── services/
│   │   ├── prompt_processor.py  # NLP prompt processing
│   │   └── model_adjuster.py    # 3D model operations
│   └── tests/               # Unit tests
├── requirements.txt         # Python dependencies
└── README.md               # This file
```

## Dependencies

### Core Libraries
- **FastAPI**: Modern, fast web framework
- **Trimesh**: 3D mesh processing
- **NumPy**: Numerical computing
- **Pydantic**: Data validation

### Optional Advanced Libraries
- **Build123d**: CAD operations
- **PyMeshLab**: Advanced mesh processing
- **Open3D**: Alternative 3D processing

## Development

### Running Tests
```bash
pytest app/tests/
```

### Code Style
The project follows Python PEP 8 style guidelines.

### Adding New Operations

1. Add the operation to `OperationType` enum in `schemas.py`
2. Add prompt patterns in `PromptProcessor.operation_patterns`
3. Implement the operation in `ModelAdjuster._apply_operation()`

## Future Enhancements

- [ ] Advanced NLP with spaCy or transformers
- [ ] Real-time operation preview
- [ ] Batch processing for multiple files
- [ ] WebSocket support for live updates
- [ ] GPU acceleration for complex operations
- [ ] Integration with CAD software APIs
