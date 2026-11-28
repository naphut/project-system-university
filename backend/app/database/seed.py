import logging
from typing import Optional
from sqlalchemy.orm import Session

from app.database.session import SessionLocal, engine
from app.models import Base
from app.models.user import User
from app.database.seeders.roles_seeder import seed_roles
from app.database.seeders.master_seeder import seed_master_dataset

logger = logging.getLogger(__name__)


def seed_database(db: Optional[Session] = None):
    """
    Strictly idempotent database bootstrapper.
    - Ensures canonical 8 institutional roles exist.
    - Populates the unified BELTEI International University dataset ONLY when the
      database has 0 users (fresh/reset database), so restarting the server NEVER
      overwrites admin/teacher/student edits or duplicates records.
    """
    Base.metadata.create_all(bind=engine)
    should_close = False
    if db is None:
        db = SessionLocal()
        should_close = True

    try:
        seed_roles(db)
        if db.query(User).count() == 0:
            logger.info("Empty database detected — populating unified BELTEI International University dataset...")
            summary = seed_master_dataset(db)
            db.commit()
            logger.info(f"Master dataset populated & verified: {summary}")
        else:
            db.commit()
            logger.info("Existing database detected — preserving persisted records.")
    except Exception as e:
        db.rollback()
        logger.error(f"Error during database seeding: {e}")
        raise e
    finally:
        if should_close:
            db.close()


def reset_and_seed_database() -> dict:
    """
    Completely wipe all tables in the active database, recreate schema cleanly,
    and populate the unified BELTEI International University dataset with full integrity verification.
    """
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_roles(db)
        summary = seed_master_dataset(db)
        db.commit()
        return summary
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    import sys
    if "--reset" in sys.argv:
        result = reset_and_seed_database()
        print("RESET_AND_SEED_COMPLETE:", result)
    else:
        seed_database()
