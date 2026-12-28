
from app.extensions import db


class Doctor(db.Model):

    __tablename__ = "doctors"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    full_name = db.Column(
        db.String(150),
        nullable=False
    )

    specialization = db.Column(
        db.String(150),
        nullable=False
    )

    experience = db.Column(
        db.Integer
    )

    phone = db.Column(
        db.String(15)
    )

    is_active = db.Column(
        db.Boolean,
        default=True
    )

    appointments = db.relationship(
        "Appointment",
        back_populates="doctor"
    )
