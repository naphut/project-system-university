"""
Modular seeder forwarder for seed_admissions.py.
Delegates to app.database.seeders.admissions_seeder.seed_admissions.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.admissions_seeder import seed_admissions

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_admissions(db)
        db.commit()
        print('Successfully executed seed_admissions.')
    finally:
        db.close()
