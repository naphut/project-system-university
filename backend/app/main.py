import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse, RedirectResponse

from app.core.config import settings
from app.middleware.cors import setup_cors
from app.middleware.logging_middleware import LoggingMiddleware
from app.routers import register_routers
from app.database.connection import init_db, check_db_connection
from app.database.seed import seed_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    init_db()
    seed_database()
    yield
    # Shutdown

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Comprehensive Enterprise Backend API for University Management System (Admin, Teacher, Student, Parent Portals)",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Setup Middlewares
setup_cors(app)
app.add_middleware(LoggingMiddleware)

# Mount Uploads directory
upload_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "uploads")
os.makedirs(upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=upload_dir), name="uploads")

# Mount Static / Receipts directory
receipts_dir = os.path.join(upload_dir, "receipts")
os.makedirs(receipts_dir, exist_ok=True)
app.mount("/receipts", StaticFiles(directory=receipts_dir), name="receipts")

# Register All 25 Routers
register_routers(app, prefix=settings.API_V1_STR)

@app.get("/", tags=["Health"])
def root():
    return {
        "status": "online",
        "system": settings.PROJECT_NAME,
        "version": "1.0.0",
        "docs": "/docs",
        "api_v1": settings.API_V1_STR
    }

@app.get(f"{settings.API_V1_STR}/health", tags=["Health"])
def health_check():
    db_healthy = check_db_connection()
    return {
        "status": "healthy" if db_healthy else "degraded",
        "database": "connected" if db_healthy else "disconnected",
        "portals": {
            "admin": "http://localhost:3000",
            "teacher": "http://localhost:3001",
            "student": "http://localhost:3002",
            "parent": "http://localhost:3003"
        }
    }

# Portal Shortcuts & Redirects (handles users visiting port 8000 in browser)
@app.get("/login", include_in_schema=False)
@app.get("/admin", include_in_schema=False)
@app.get("/admin/login", include_in_schema=False)
@app.get("/dashboard", include_in_schema=False)
def redirect_to_admin_portal():
    return RedirectResponse(url="http://localhost:3000/login", status_code=307)

@app.get("/teacher", include_in_schema=False)
@app.get("/teacher/login", include_in_schema=False)
def redirect_to_teacher_portal():
    return RedirectResponse(url="http://localhost:3001/login", status_code=307)

@app.get("/student", include_in_schema=False)
@app.get("/student/login", include_in_schema=False)
def redirect_to_student_portal():
    return RedirectResponse(url="http://localhost:3002/login", status_code=307)

@app.get("/parent", include_in_schema=False)
@app.get("/parent/login", include_in_schema=False)
def redirect_to_parent_portal():
    return RedirectResponse(url="http://localhost:3003/login", status_code=307)

