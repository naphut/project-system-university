import pytest
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from fastapi.testclient import TestClient

from app.database.base import Base
from app.database.session import get_db
from app.database.seed import seed_database
from app.main import app
from app.models.user import User
from app.core.security import create_access_token

# Configure dedicated in-memory SQLite database
test_engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)

# Initialize schema on in-memory database
Base.metadata.create_all(bind=test_engine)

# Pre-seed the in-memory database using the centralized seeder
TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
_seed_session = TestingSession()
try:
    seed_database(_seed_session)
finally:
    _seed_session.close()

@pytest.fixture(scope="function")
def db_session():
    """
    Function-scoped database session with savepoint rollback.
    Prevents tests from mutating the base seed data or leaking changes across tests.
    """
    connection = test_engine.connect()
    trans = connection.begin()
    session = TestingSession(bind=connection)

    nested = connection.begin_nested()

    @event.listens_for(session, "after_transaction_end")
    def restart_savepoint(sess, transaction):
        nonlocal nested
        if not nested.is_active:
            nested = connection.begin_nested()

    yield session

    session.close()
    trans.rollback()
    connection.close()

@pytest.fixture(scope="function")
def client(db_session):
    """
    FastAPI TestClient with get_db dependency overridden to use the isolated db_session.
    """
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

@pytest.fixture
def admin_token(db_session):
    user = db_session.query(User).filter(User.username == "admin").first()
    return create_access_token(subject=user.id, role="ADMIN")

@pytest.fixture
def student_token(db_session):
    user = db_session.query(User).filter(User.username == "vireak.sok").first()
    return create_access_token(subject=user.id, role="STUDENT")

@pytest.fixture
def teacher_token(db_session):
    user = db_session.query(User).filter(User.username == "ret.naphut").first()
    return create_access_token(subject=user.id, role="TEACHER")

@pytest.fixture
def parent_token(db_session):
    user = db_session.query(User).filter(User.username == "sok.bunna@family.beltei.edu.kh").first()
    return create_access_token(subject=user.id, role="PARENT")
