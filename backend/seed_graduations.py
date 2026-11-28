"""
Modular seeder forwarder for seed_graduations.py.
Delegates to app.database.seeders.graduations_seeder.seed_graduations.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.graduations_seeder import seed_graduations

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_graduations(db)
        db.commit()
        print('Successfully executed seed_graduations.')
    finally:
        db.close()
