"""
Modular seeder forwarder for seed_communication.py.
Delegates to app.database.seeders.communication_seeder.seed_communication.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.communication_seeder import seed_communication

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_communication(db)
        db.commit()
        print('Successfully executed seed_communication.')
    finally:
        db.close()
