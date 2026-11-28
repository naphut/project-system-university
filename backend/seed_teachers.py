"""
Modular seeder forwarder for seed_teachers.py.
Delegates to app.database.seeders.teachers_seeder.seed_teachers.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.teachers_seeder import seed_teachers

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_teachers(db)
        db.commit()
        print('Successfully executed seed_teachers.')
    finally:
        db.close()
