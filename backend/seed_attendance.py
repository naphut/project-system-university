"""
Modular seeder forwarder for seed_attendance.py.
Delegates to app.database.seeders.attendance_seeder.seed_attendance.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.attendance_seeder import seed_attendance

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_attendance(db)
        db.commit()
        print('Successfully executed seed_attendance.')
    finally:
        db.close()
