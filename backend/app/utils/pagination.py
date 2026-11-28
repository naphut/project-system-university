from typing import Generic, TypeVar, List, Optional
from pydantic import BaseModel
from sqlalchemy.orm import Query

T = TypeVar("T")

class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    size: int
    total_pages: int

def paginate(query: Query, page: int = 1, size: int = 20) -> dict:
    if page < 1:
        page = 1
    if size < 1:
        size = 20
    total = query.count()
    total_pages = (total + size - 1) // size if total > 0 else 1
    offset = (page - 1) * size
    items = query.offset(offset).limit(size).all()
    return {
        "items": items,
        "total": total,
        "page": page,
        "size": size,
        "total_pages": total_pages
    }
