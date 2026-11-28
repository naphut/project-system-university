"""
Modular seeder forwarder for seed_hr.py.
Delegates to app.database.seeders.hr_seeder.seed_hr.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.hr_seeder import seed_hr

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_hr(db)
        db.commit()
        print('Successfully executed seed_hr.')
    finally:
        db.close()
