"""
Modular seeder forwarder for seed_students.py.
Delegates to app.database.seeders.students_seeder.seed_students.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.students_seeder import seed_students

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_students(db)
        db.commit()
        print('Successfully executed seed_students.')
    finally:
        db.close()
