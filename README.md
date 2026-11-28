# University Management System (BELTEI International University)

A comprehensive, multi-portal University Management System powered by **FastAPI** on the backend and **React** on the frontend, featuring 4 dedicated role-based portals:

- **Admin Portal** (`http://localhost:3000`)
- **Teacher Portal** (`http://localhost:3001`)
- **Student Portal** (`http://localhost:3002`)
- **Parent Portal** (`http://localhost:3003`)
- **FastAPI REST API & Docs** (`http://localhost:8000/docs`)

---

## 🏛️ System Architecture

```
project-system-university/
├── backend/              # FastAPI REST API, SQLAlchemy ORM, SQLite & seeders
│   ├── app/              # Core application (models, routers, schemas, services)
│   ├── tests/            # Automated pytest test suites
│   ├── requirements.txt  # Python backend dependencies
│   └── .env.example      # Sample environment configuration
├── admin-frontend/       # Admin & HR & Registrar portal (React + Tailwind CSS)
├── teacher-portal/       # Faculty & Teacher portal (Classes, Grades, Attendance)
├── student-portal/       # Student portal (Enrollments, Schedule, Payments)
├── parent-portal./       # Parent / Guardian monitoring portal
├── presentation/         # Project documentation, pitch slides (HTML & PPTX)
└── .gitignore            # Git ignore configuration
```

---

## 🚀 Quick Start Guide

### 1. Backend Setup (FastAPI)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env

# Run backend API
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation will be available at: `http://localhost:8000/docs`

### 2. Frontend Portals Setup (React)

Open separate terminal tabs for each portal:

#### Admin Portal (Port 3000):
```bash
cd admin-frontend
npm install
PORT=3000 npm start
```

#### Teacher Portal (Port 3001):
```bash
cd teacher-portal
npm install
PORT=3001 npm start
```

#### Student Portal (Port 3002):
```bash
cd student-portal
npm install
PORT=3002 npm start
```

#### Parent Portal (Port 3003):
```bash
cd "parent-portal."
npm install
PORT=3003 npm start
```

---

## 🧪 Testing

Run automated backend tests:

```bash
cd backend
./venv/bin/pytest tests/test_cross_portal_integration.py
```

---

## 🔒 Security & RBAC
- Role-based Access Control (RBAC) supporting 8 distinct roles:
  - Super Admin (`ROL-01`)
  - Academic Registrar (`ROL-02`)
  - Department Head (`ROL-03`)
  - Faculty / Teacher (`ROL-04`)
  - Human Resources (`ROL-05`)
  - Finance Officer (`ROL-06`)
  - Student (`ROL-07`)
  - Parent / Guardian (`ROL-08`)
- JWT authentication with secure password hashing (`bcrypt`).
