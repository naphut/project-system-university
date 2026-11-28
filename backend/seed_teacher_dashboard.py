"""
Modular seeder forwarder for seed_teacher_dashboard.py.
Delegates to app.database.seeders.classes_seeder.seed_classes.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.classes_seeder import seed_classes

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_classes(db)
        db.commit()
        print('Successfully executed seed_classes.')
    finally:
        db.close()
