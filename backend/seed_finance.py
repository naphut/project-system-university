"""
Modular seeder forwarder for seed_finance.py.
Delegates to app.database.seeders.finance_seeder.seed_finance.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.finance_seeder import seed_finance

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_finance(db)
        db.commit()
        print('Successfully executed seed_finance.')
    finally:
        db.close()
