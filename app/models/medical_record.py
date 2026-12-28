
from datetime import datetime, timezone

from app.extensions import db


class MedicalRecord(db.Model):

    __tablename__ = "medical_records"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    patient_id = db.Column(
        db.Integer,
        db.ForeignKey("patients.id"),
        nullable=False
    )

    # Admin who created the record
    created_by = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    diagnosis = db.Column(
        db.Text
    )

    treatment = db.Column(
        db.Text
    )

    session_notes = db.Column(
        db.Text
    )

    treatment_date = db.Column(
        db.Date
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    # Relationship with Patient
    patient = db.relationship(
        "Patient",
        back_populates="medical_records"
    )

    # Relationship with Admin/User
    admin = db.relationship(
        "User",
        foreign_keys=[created_by]
    )
