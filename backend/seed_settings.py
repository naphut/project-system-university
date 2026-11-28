"""
Modular seeder forwarder for seed_settings.py.
Delegates to app.database.seeders.settings_seeder.seed_settings.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.settings_seeder import seed_settings

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_settings(db)
        db.commit()
        print('Successfully executed seed_settings.')
    finally:
        db.close()
