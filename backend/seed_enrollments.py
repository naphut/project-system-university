"""
Modular seeder forwarder for seed_enrollments.py.
Delegates to app.database.seeders.enrollments_seeder.seed_enrollments.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.enrollments_seeder import seed_enrollments

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_enrollments(db)
        db.commit()
        print('Successfully executed seed_enrollments.')
    finally:
        db.close()
