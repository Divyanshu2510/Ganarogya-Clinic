
from datetime import datetime, timezone

from app.extensions import db


class Patient(db.Model):

    __tablename__ = "patients"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    # Connect with User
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

    age = db.Column(
        db.Integer
    )

    gender = db.Column(
        db.String(20)
    )

    date_of_birth = db.Column(
        db.Date
    )

    address = db.Column(
        
    )

    emergency_contact = db.Column(
        db.String(15)
    )

    medical_history = db.Column(
        db.Text
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )

    # Relationship
    user = db.relationship(
        "User",
        back_populates="patient"
    )

    appointments = db.relationship(
        "Appointment",
        back_populates="patient"
    )

    medical_records = db.relationship(
        "MedicalRecord",
        back_populates="patient"
    )
