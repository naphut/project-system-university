"""
Modular seeder forwarder for seed_documents.py.
Delegates to app.database.seeders.documents_seeder.seed_documents.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.database.seeders.documents_seeder import seed_documents

if __name__ == '__main__':
    db = SessionLocal()
    try:
        seed_documents(db)
        db.commit()
        print('Successfully executed seed_documents.')
    finally:
        db.close()
