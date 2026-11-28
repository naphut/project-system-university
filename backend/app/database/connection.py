import logging
from sqlalchemy import text
from app.database.session import engine, SessionLocal
from app.models import Base

logger = logging.getLogger(__name__)

def is_sqlite() -> bool:
    """Return True if the configured database engine dialect is SQLite."""
    return engine.dialect.name == "sqlite"

def check_alembic_version():
    """Verify database revision against latest Alembic head for PostgreSQL."""
    try:
        from alembic.migration import MigrationContext
        from alembic.script import ScriptDirectory
        from alembic.config import Config
        import os

        ini_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "alembic.ini")
        if not os.path.exists(ini_path):
            return
        cfg = Config(ini_path)
        script = ScriptDirectory.from_config(cfg)
        head_rev = script.get_current_head()

        with engine.connect() as conn:
            ctx = MigrationContext.configure(conn)
            current_rev = ctx.get_current_revision()

        if current_rev != head_rev:
            logger.warning(
                f"DATABASE SCHEMA WARNING: Database revision '{current_rev}' is behind latest head '{head_rev}'. "
                "Please execute 'alembic upgrade head' before serving traffic."
            )
        else:
            logger.info(f"Database schema verified: up-to-date with Alembic revision '{current_rev}'.")
    except Exception as e:
        logger.warning(f"Could not verify Alembic revision status: {e}")

def init_db():
    try:
        active_dialect = engine.dialect.name
        logger.info(f"Database connection initialized. Active dialect: '{active_dialect}'")

        Base.metadata.create_all(bind=engine)
        logger.info("Database tables verified/created successfully via Base.metadata.create_all.")

        # If dialect is not SQLite (e.g. PostgreSQL in docker-compose / production), skip manual ALTER TABLE statements
        if not is_sqlite():
            logger.info(
                f"PostgreSQL/non-SQLite dialect ('{active_dialect}') detected. "
                "Skipping manual SQLite ALTER TABLE statements. Checking Alembic migration status..."
            )
            check_alembic_version()
            return

        logger.info("SQLite dialect detected. Running automatic schema column synchronizations...")
        # Auto-migrate new columns for examinations table if missing in SQLite
        with engine.connect() as conn:
            columns_to_add = [
                ("title", "VARCHAR(150)"),
                ("course_code", "VARCHAR(50)"),
                ("course_name", "VARCHAR(150)"),
                ("start_time", "VARCHAR(20) DEFAULT '09:00'"),
                ("end_time", "VARCHAR(20) DEFAULT '11:00'"),
                ("room_name", "VARCHAR(100) DEFAULT 'Auditorium Turing A'"),
                ("invigilator", "VARCHAR(100) DEFAULT 'Dr. Gregory Vance'"),
                ("status", "VARCHAR(50) DEFAULT 'Scheduled'")
            ]
            for col_name, col_type in columns_to_add:
                try:
                    conn.execute(text(f"ALTER TABLE examinations ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                except Exception:
                    pass  # Column already exists

            # Auto-migrate new columns for grades table if missing in SQLite
            grade_columns_to_add = [
                ("quiz_score", "FLOAT DEFAULT 0.0"),
                ("course_code", "VARCHAR(50)"),
                ("course_name", "VARCHAR(150)"),
                ("semester", "VARCHAR(50) DEFAULT 'Fall 2025'"),
                ("credits", "FLOAT DEFAULT 3.0"),
                ("remarks", "VARCHAR(255)")
            ]
            for col_name, col_type in grade_columns_to_add:
                try:
                    conn.execute(text(f"ALTER TABLE grades ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                except Exception:
                    pass

            # Auto-migrate new columns for graduations table if missing in SQLite
            grad_columns_to_add = [
                ("expected_term", "VARCHAR(50) DEFAULT 'Spring 2026'"),
                ("credits_required", "FLOAT DEFAULT 130.0"),
                ("credits_completed", "FLOAT DEFAULT 130.0"),
                ("credits_satisfied", "BOOLEAN DEFAULT 1"),
                ("gpa_minimum", "FLOAT DEFAULT 2.00"),
                ("gpa_actual", "FLOAT DEFAULT 3.86"),
                ("gpa_satisfied", "BOOLEAN DEFAULT 1"),
                ("fee_outstanding", "FLOAT DEFAULT 0.0"),
                ("fee_satisfied", "BOOLEAN DEFAULT 1"),
                ("library_unreturned_books", "FLOAT DEFAULT 0.0"),
                ("library_fines", "FLOAT DEFAULT 0.0"),
                ("library_satisfied", "BOOLEAN DEFAULT 1"),
                ("department_approval", "BOOLEAN DEFAULT 1"),
                ("registrar_approval", "BOOLEAN DEFAULT 0"),
                ("remarks", "VARCHAR(255)")
            ]
            for col_name, col_type in grad_columns_to_add:
                try:
                    conn.execute(text(f"ALTER TABLE graduations ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                except Exception:
                    pass

            # Auto-migrate new columns for invoices table if missing in SQLite
            invoice_columns_to_add = [
                ("term", "VARCHAR(50) DEFAULT 'Spring 2026'"),
                ("issue_date", "DATE"),
                ("payment_method", "VARCHAR(100) DEFAULT 'Direct Bank Wire'"),
                ("remarks", "TEXT")
            ]
            for col_name, col_type in invoice_columns_to_add:
                try:
                    conn.execute(text(f"ALTER TABLE invoices ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                except Exception:
                    pass

            # Auto-migrate two_factor_secret column for users table if missing in SQLite
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN two_factor_secret VARCHAR(64)"))
                conn.commit()
            except Exception:
                pass

            # Auto-migrate floor and status columns for rooms table if missing in SQLite
            for col_name, col_type in [("floor", "INTEGER DEFAULT 1"), ("status", "VARCHAR(50) DEFAULT 'Available'")]:
                try:
                    conn.execute(text(f"ALTER TABLE rooms ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                except Exception:
                    pass
    except Exception as e:
        logger.error(f"Error creating database tables: {e}")
        raise e

def check_db_connection() -> bool:
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return True
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
        return False
