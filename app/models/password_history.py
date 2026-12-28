
from datetime import datetime, timezone

from app.extensions import db


class PasswordHistory(db.Model):

    __tablename__ = "password_history"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    password_hash = db.Column(
        db.String(255),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    # Relationship with User
    user = db.relationship(
        "User",
        back_populates="password_history"
    )
