"""
Modular seeder forwarder for seed_grades.py.
Delegates to app.database.seeders.grades_seeder.seed_grades.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.grades_seeder import seed_grades

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_grades(db)
        db.commit()
        print('Successfully executed seed_grades.')
    finally:
        db.close()
