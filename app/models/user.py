
from datetime import datetime, timezone

from app.extensions import db


class User(db.Model):

    __tablename__ = "users"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    # Common login information
    username = db.Column(
        db.String(100),
        unique=True,
        nullable=False
    )

    email = db.Column(
        db.String(150),
        unique=True,
        nullable=False
    )

    phone = db.Column(
        db.String(15),
        unique=True,
        nullable=True
    )

    password_hash = db.Column(
        db.String(255),
        nullable=True
    )

    # Account type
    account_type = db.Column(
        db.String(20),
        nullable=False
    )

    # Google login
    google_id = db.Column(
        db.String(255),
        unique=True,
        nullable=True
    )

    # Verification
    is_email_verified = db.Column(
        db.Boolean,
        default=False
    )

    is_phone_verified = db.Column(
        db.Boolean,
        default=False
    )

    is_active = db.Column(
        db.Boolean,
        default=True
    )

    registration_completed = db.Column(
        db.Boolean,
        default=False,
        nullable=False
    )



    # Password validity
    password_changed_at = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    password_expires_at = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    # Patient relationship
    patient = db.relationship(
        "Patient",
        back_populates="user",
        uselist=False
    )

    # Admin relationship
    admin = db.relationship(
        "Admin",
        back_populates="user",
        uselist=False
    )

    # Password history relationship
    password_history = db.relationship(
        "PasswordHistory",
        back_populates="user",
        cascade="all, delete-orphan"
    )
