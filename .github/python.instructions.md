# python.instructions.md

## General Guidelines

- Always use **Python virtual environment (venv)** for the backend project.
  - Create with `python -m venv venv`
  - Activate with:
    - Linux/Mac: `source venv/bin/activate`
    - Windows: `venv\Scripts\activate`
- Install backend dependencies inside `venv` (never globally).
- Generate a `requirements.txt` and keep it updated (`pip freeze > requirements.txt`).
- When generating backend code (FastAPI, mesh processing with `trimesh`, etc.), ensure that:
  - All imports assume dependencies are installed inside `venv`.
  - Include comments in generated code where a `pip install` is required.
- Do not mix frontend (Next.js/React) dependencies with backend — keep them separate.
- Always write clear, modular, and idiomatic Python code.
- Use type hints for all function parameters and return values.
- Follow PEP8 style guidelines unless the project specifies otherwise.
- Use descriptive variable and function names.
- Add docstrings for modules, classes, and functions (Google-style or reST).
- Prefer list comprehensions and generator expressions for conciseness.
- Handle errors gracefully using exceptions, not error codes.
- Avoid unnecessary global state; prefer dependency injection.
- Write pure functions where possible (no side effects).
- Include inline comments only when logic is non-obvious.
- Ensure code is compatible with Python 3.10+.
- Prefer `pathlib` for filesystem paths.
- Use context managers (`with`) for file and resource handling.

---

## Project Organization

Use a clear folder structure (example for this project):

```
project_root/
  backend/
    app/
      __init__.py
      api/
      models/
      services/
      utils/
    tests/
    main.py
  frontend/   # if present
  scripts/    # CLI or helper scripts
  docs/
```

- Separate concerns: API endpoints, business logic, and data models live in distinct modules.
- Group domain-specific code (e.g., mesh processing) into dedicated subpackages.
- Keep the backend runnable via `uvicorn app.main:app --reload` during development.

---

## Testing

- Write unit tests for new functionality using `pytest`.
- Mock external dependencies (LLM calls, file storage, network) in tests.
- Ensure tests are deterministic and fast.
- Add basic integration tests for API endpoints using `httpx` or `FastAPI`'s TestClient.
- Include a few test assets (small STLs) from Thingi10K for mesh ops tests.

---

## Dependencies

- Use `pyproject.toml` with Poetry, Hatch, or requirements.txt for dependency management.
- Pin dependency versions for production.
- Use virtual environments for isolation.
- Minimal starter requirements for PoC2:

```text
fastapi
uvicorn[standard]
pydantic
trimesh
pytest
httpx
python-multipart  # for file uploads
```

---

## Logging

- Use the standard `logging` module instead of `print`.
- Configure loggers in a central logging module (`app/utils/logging.py`).
- Provide meaningful log messages with context (request id, model id).

---

## API Design (FastAPI)

- Use FastAPI for building APIs.
- Define request/response models with Pydantic.
- Organize routes under `app/api/` and group by domain (e.g., `mesh.py`, `nlp.py`).
- Version routes (`/api/v1/`) for future compatibility.
- Prefer `async` endpoints when interacting with I/O or external APIs.
- Validate inputs thoroughly and return structured error responses.
- Include a `/health` endpoint and an OpenAPI schema (FastAPI does this automatically).
- Add CORS middleware for frontend integration.

**Example Pydantic models:**

```python
from pydantic import BaseModel
from typing import Optional, List

class Operation(BaseModel):
    type: str
    axis: Optional[str] = None
    factor: Optional[float] = None
    value: Optional[List[float]] = None

class NLPRequest(BaseModel):
    prompt: str

class NLPResponse(BaseModel):
    operations: List[Operation]
```

**Example route stub:**

```python
from fastapi import APIRouter
from app.models import NLPRequest, NLPResponse

router = APIRouter()

@router.post("/nlp-to-ops", response_model=NLPResponse)
async def nlp_to_ops(req: NLPRequest):
    # placeholder for NLP parsing logic
    return NLPResponse(operations=[{"type": "scale", "axis": "z", "factor": 0.5}])
```

---

## Mesh Processing (trimesh and related)

- Use `trimesh` for loading, manipulating, and exporting 3D meshes.
- Preferred pattern: load → validate → operate → re-validate → export.
- Always sanitize and validate user-uploaded files before processing.
- Check properties like `mesh.is_watertight`, `mesh.is_winding_consistent`, and `mesh.volume`.
- For transforms that don't change topology (scale/translate/rotate), apply `mesh.apply_scale` / `mesh.apply_translation` / `mesh.apply_matrix` and return a lightweight GLTF/GLB preview for the frontend.
- For topology-changing ops (boolean, hollowing, remeshing), run server-side and mark requests as **long-running** (background tasks / worker queue).
- Use `trimesh.repair` utilities and consider `pymeshlab` or `meshfix` for advanced repairs when needed.

**Example: scale z-axis**

```python
import trimesh
from pathlib import Path

mesh = trimesh.load("/tmp/uploaded.stl")
mesh.apply_scale((1.0, 1.0, 0.5))
mesh.export("/tmp/scaled.stl")
```

**Notes:**
- Prefer exporting a small GLTF/DRACO-compressed preview for the UI and only expose full STLs for downloads.
- Keep units consistent (document whether meshes are treated as mm or meters). Convert if needed.

---

## Performance

- For CPU-bound mesh ops, consider `concurrent.futures.ProcessPoolExecutor` or Celery workers.
- For I/O-bound tasks (network/LLM calls), use asyncio and `httpx`.
- Profile expensive functions before optimizing (`cProfile`, `line_profiler`).
- Implement caching for repeated analyses (memoize results keyed by file hash + operation args).

---

## Security

- Never trust client input; validate and sanitize all inputs.
- Avoid `eval`/`exec` on generated code.
- Store secrets (API keys) in environment variables and use a secrets manager for prod.
- Limit file sizes for uploads and scan for suspicious content.
- Apply rate limiting to public endpoints.

---

## Documentation

- Use `mkdocs` or `sphinx` for project documentation.
- Document API endpoints via FastAPI OpenAPI and add usage examples.
- Include a developer README for local setup and running tests.

---

## Code Review

- Ensure PRs are small, focused, and include tests.
- Review for correctness, readability, and performance.
- Reject PRs without tests or documentation.

---

## Example Copilot Prompt Anchors

Use these prompts to guide GitHub Copilot to scaffold or refactor code:

- "Create a FastAPI POST endpoint `/nlp-to-ops` that accepts an `NLPRequest` and returns `NLPResponse` using Pydantic models."
- "Implement a `trimesh` utility function that loads an uploaded STL, scales the mesh along the Z axis, and returns a GLTF preview path."
- "Add pytest tests for the NLP parser that map 5 example natural language prompts to expected operation JSON."

---

*End of file.*
