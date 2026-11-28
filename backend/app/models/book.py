import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, Text
from sqlalchemy.orm import relationship
from app.database.base import Base

class Book(Base):
    __tablename__ = "books"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    isbn = Column(String(50), unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=False)
    author = Column(String(200), nullable=False)
    publisher = Column(String(200), nullable=True)
    edition = Column(String(50), nullable=True)
    category = Column(String(100), default="Computer Science")
    total_copies = Column(Integer, default=5)
    available_copies = Column(Integer, default=5)
    shelf_location = Column(String(100), default="Floor 3, Shelf CS-102")
    cover_image = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    loans = relationship("LibraryLoan", back_populates="book")

    @property
    def rackLocation(self) -> str:
        return self.shelf_location or "A-1-01"

    @property
    def rack_location(self) -> str:
        return self.shelf_location or "A-1-01"

    @property
    def totalCopies(self) -> int:
        return int(self.total_copies or 0)

    @property
    def availableCopies(self) -> int:
        return int(self.available_copies or 0)

    @property
    def status(self) -> str:
        avail = int(self.available_copies or 0)
        if avail <= 0:
            return "Out of Stock"
        elif avail <= 4:
            return "Low Stock"
        return "Available"

