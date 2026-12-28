
from datetime import datetime, timezone

from app.extensions import db


class OTPVerification(db.Model):

    __tablename__ = "otp_verifications"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    identifier = db.Column(
        db.String(150),
        nullable=False
    )

    # email or phone
    channel = db.Column(
        db.String(20),
        nullable=False
    )

    # registration or password_reset
    purpose = db.Column(
        db.String(30),
        nullable=False
    )

    # Store hashed OTP, not plain OTP
    otp_hash = db.Column(
        db.String(255),
        nullable=False
    )

    expires_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    attempts = db.Column(
        db.Integer,
        default=0
    )

    verified_at = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )
