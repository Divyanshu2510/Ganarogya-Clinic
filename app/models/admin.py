
from datetime import datetime, timezone

from app.extensions import db


VALID_ADMIN_ROLES = {
    "superuser",
    "supervisor",
    "manager",
    "doctor"
}


class Admin(db.Model):

    __tablename__ = "admins"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    full_name = db.Column(
        db.String(150),
        nullable=False
    )

    role = db.Column(
        db.String(30),
        nullable=False
    )

    department = db.Column(
        db.String(100)
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    user = db.relationship(
        "User",
        back_populates="admin"
    )

    def __init__(self, **kwargs):
        role = kwargs.get("role")

        if role:
            role = role.lower().strip()
            if role not in VALID_ADMIN_ROLES:
                raise ValueError("Invalid admin role.")

            kwargs["role"] = role

        super().__init__(**kwargs)
