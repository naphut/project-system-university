from typing import Any
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel, to_snake

class BaseSchema(BaseModel):
    """
    BaseSchema provides automatic dual camelCase / snake_case interoperability for all schemas:
    - alias_generator=to_camel generates camelCase aliases for all snake_case field definitions.
    - populate_by_name=True allows instantiation using either snake_case or camelCase field names.
    - from_attributes=True enables ORM mode serialization directly from SQLAlchemy models.
    - __getattr__ enables transparent attribute access using camelCase (e.g. obj.courseCode -> obj.course_code).
    """
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
        extra="ignore"
    )

    def __getattr__(self, name: str) -> Any:
        # Transparently resolve camelCase attribute access to snake_case field
        snake = to_snake(name)
        if snake in self.__dict__:
            return self.__dict__[snake]
        return super().__getattribute__(name)
