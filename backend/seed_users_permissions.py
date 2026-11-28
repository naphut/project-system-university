"""
Modular seeder forwarder for seed_users_permissions.py.
Delegates to app.database.seeders.users_seeder.seed_users.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.users_seeder import seed_users

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_users(db)
        db.commit()
        print('Successfully executed seed_users.')
    finally:
        db.close()
