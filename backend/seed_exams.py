"""
Modular seeder forwarder for seed_exams.py.
Delegates to app.database.seeders.exams_seeder.seed_exams.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.exams_seeder import seed_exams

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_exams(db)
        db.commit()
        print('Successfully executed seed_exams.')
    finally:
        db.close()
