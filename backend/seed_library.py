"""
Modular seeder forwarder for seed_library.py.
Delegates to app.database.seeders.library_seeder.seed_library.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.library_seeder import seed_library

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_library(db)
        db.commit()
        print('Successfully executed seed_library.')
    finally:
        db.close()
