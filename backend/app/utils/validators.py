import re

EMAIL_REGEX = r"^[\w\.-]+@[\w\.-]+\.\w+$"
PHONE_REGEX = r"^\+?[0-9\s\-()]{7,20}$"

def is_valid_email(email: str) -> bool:
    if not email:
        return False
    return bool(re.match(EMAIL_REGEX, email))

def is_valid_phone(phone: str) -> bool:
    if not phone:
        return True
    return bool(re.match(PHONE_REGEX, phone))

def validate_student_id(student_id: str) -> bool:
    return bool(student_id and len(student_id.strip()) >= 4)
