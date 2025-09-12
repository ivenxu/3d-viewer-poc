# 3D Model Viewer & Adjustment PoC

A proof-of-concept application for 3D model visualization and prompt-based adjustments.

## Project Structure

```
3d-viewer-poc/
├── frontend/                # Next.js project (PoC1 + future UI work)
│   ├── app/                 # Next.js app directory
│   ├── components/          # React components
│   │   ├── 3d/             # 3D viewer components
│   │   └── ui/             # UI components (shadcn/ui)
│   ├── lib/                # Utilities and configurations
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
│
├── backend/                 # Python backend (PoC2)
│   ├── app/
│   │   ├── main.py         # FastAPI entry point
│   │   ├── api/v1/         # API routes
│   │   ├── models/         # Pydantic schemas
│   │   ├── services/       # Business logic (NLP → operations)
│   │   └── tests/          # Unit tests
│   ├── requirements.txt    # Python dependencies
│   └── README.md          # Backend documentation
│
├── shared/                  # Shared schemas/interfaces
│   └── operation_schema.json
│
├── instructions/            # Development guidelines
│   ├── react.instructions.md
│   ├── tailwind-shadcn.instructions.md
│   ├── threejs.instructions.md
│   └── python.instructions.md
│
└── README.md               # This file
```

## Features

### PoC 1: 3D Model Viewer (Frontend)
- **Interactive 3D Viewer**: Built with Three.js and React Three Fiber
- **File Upload**: Support for STL, OBJ, PLY formats
- **Model Visualization**: Orbit controls, lighting, environment
- **Responsive Design**: Works on desktop and mobile
- **Modern UI**: Built with Next.js, Tailwind CSS, and shadcn/ui

### PoC 2: Prompt-Based Adjustments (Backend)
- **Natural Language Processing**: Convert text prompts to 3D operations
- **3D Model Operations**: Scale, hollow, cut, rotate, mirror, smooth, simplify
- **REST API**: FastAPI backend with async processing
- **File Format Support**: STL, OBJ, PLY input/output
- **Real-time Processing**: Efficient 3D mesh manipulation

## Quick Start

### Prerequisites
- Node.js 18+ (for frontend)
- Python 3.8+ (for backend)

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### Backend Development
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m app.main
```
API available at [http://localhost:8000](http://localhost:8000)

## API Usage Examples

### Adjust a 3D Model
```bash
curl -X POST "http://localhost:8000/api/v1/adjust-model" \
  -F "file=@model.stl" \
  -F "prompt=scale by 2 and make hollow with 2mm walls"
```

### Parse a Prompt
```bash
curl -X POST "http://localhost:8000/api/v1/parse-prompt" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "rotate 45 degrees and smooth the surface"}'
```

## Technology Stack

### Frontend
- **Framework**: Next.js 15 with App Router
- **3D Graphics**: Three.js + React Three Fiber + Drei
- **UI Components**: shadcn/ui + Tailwind CSS
- **Language**: JavaScript/TypeScript

### Backend
- **Framework**: FastAPI (Python)
- **3D Processing**: Trimesh + NumPy
- **Async Processing**: Uvicorn + asyncio
- **Data Validation**: Pydantic

### Development Tools
- **Testing**: pytest (backend), React Testing Library (frontend)
- **Code Quality**: ESLint, Black, isort
- **Documentation**: OpenAPI/Swagger (auto-generated)

## Supported 3D Operations

| Operation | Description | Example Prompts |
|-----------|-------------|-----------------|
| **Scale** | Resize model | "scale by 2", "make 50% smaller" |
| **Hollow** | Create hollow interior | "make hollow", "2mm wall thickness" |
| **Cut** | Remove parts | "cut the top", "slice in half" |
| **Rotate** | Rotate around axis | "rotate 90 degrees", "turn upside down" |
| **Mirror** | Flip across axis | "mirror horizontally", "flip on x-axis" |
| **Smooth** | Smooth surface | "smooth the surface", "round the edges" |
| **Simplify** | Reduce polygons | "simplify", "fewer polygons" |

## Development Guidelines

The project includes comprehensive development guidelines in the `instructions/` directory:

- **React**: Component patterns, hooks usage, performance optimization
- **Tailwind + shadcn/ui**: Utility classes, component composition, theming
- **Three.js**: 3D scene setup, model loading, animations, performance
- **Python**: FastAPI patterns, async programming, 3D processing

## API Documentation

When the backend is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Testing

### Frontend Tests
```bash
cd frontend
npm test
```

### Backend Tests
```bash
cd backend
pytest
```

## Contributing

1. Follow the guidelines in the `instructions/` directory
2. Write tests for new features
3. Use conventional commit messages
4. Update documentation as needed

## License

This is a proof-of-concept project for educational purposes.

## Future Enhancements

- [ ] Real-time collaboration on 3D models
- [ ] Advanced NLP with machine learning models
- [ ] GPU acceleration for complex operations
- [ ] Integration with CAD software APIs
- [ ] WebSocket support for live updates
- [ ] Batch processing for multiple files
