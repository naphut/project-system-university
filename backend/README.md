# University Management System Backend

FastAPI + SQLAlchemy enterprise backend for the University Management System, serving 4 role-based portals (Admin, Teacher, Student, Parent).

---

## 🚀 Quick Start

### 1. Development (Local SQLite)
For development, `Base.metadata.create_all()` runs automatically on startup:

```bash
# Set up virtual environment
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Start backend server with auto-reload (port 8000)
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Production (PostgreSQL)
For production, run `alembic upgrade head` before starting the application:

```bash
# Configure PostgreSQL DATABASE_URL in .env
# DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5432/university_db

# Run database migrations to latest head
alembic upgrade head

# Start production server
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

> **Note on Migration Strategy**:
> - **SQLite (Development)**: `create_all()` + SQLite column synchronizations run automatically.
> - **PostgreSQL (Production)**: Migrations are strictly managed via Alembic. The application logs an alert if schema is unmigrated.

---

## 📦 Database Seeding

The database includes an idempotent master seeder that seeds all 8 institutional roles, default users, academic structures, classes, enrollments, attendance, exams, grades, fees, library books, HR records, documents, and settings:

```bash
# Seed all foundational university data
python -c "from app.database.seed import seed_database; seed_database()"
```

---

## 🧪 Testing

```bash
# Run unit and integration tests
pytest -v
```
