import json
from sqlalchemy.orm import Session
from app.models.system_setting import SystemSetting

def seed_settings(db: Session):
    """Seed university institutional system settings idempotently."""
    settings_data = [
        (
            "general",
            "General",
            json.dumps({"university_name": "Apex University of Science & Technology", "motto": "Excellence in Innovation", "support_email": "support@apex.edu"}),
            "General institutional configurations and contact information"
        ),
        (
            "academic",
            "Academic",
            json.dumps({"current_year": "2025-2026", "current_term": "Spring 2026", "add_drop_deadline": "2026-02-06"}),
            "Active academic cycle parameters"
        ),
        (
            "finance",
            "Finance",
            json.dumps({"currency": "USD", "payment_gateways": ["Direct Wire", "PromptPay", "Credit Card"], "late_fee_pct": 5.0}),
            "Tuition billing and currency rules"
        ),
        (
            "security",
            "Security",
            json.dumps({"two_factor_enforced": True, "session_timeout_minutes": 1440, "password_min_length": 8}),
            "Administrative and institutional security governance"
        )
    ]

    for sid, cat, val, desc in settings_data:
        setting = db.query(SystemSetting).filter(SystemSetting.id == sid).first()
        if not setting:
            setting = SystemSetting(
                id=sid,
                category=cat,
                value=val,
                description=desc
            )
            db.add(setting)
        else:
            setting.value = val
            setting.description = desc
    db.flush()
