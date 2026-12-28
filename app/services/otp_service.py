
import secrets
from datetime import datetime, timedelta, timezone

from flask import current_app
from flask_mail import Message
from werkzeug.security import generate_password_hash, check_password_hash

from app.extensions import db, mail
from app.models.otp import OTPVerification


def generate_otp():
    # Generate a random 6-digit OTP
    return str(secrets.randbelow(900000) + 100000)


def send_otp(identifier, channel, purpose="registration"):

    otp = generate_otp()

    # Hash OTP before saving it in database
    otp_hash = generate_password_hash(otp)

    # OTP will expire after 5 minutes
    otp_record = OTPVerification(
        identifier=identifier,
        channel=channel,
        purpose=purpose,
        otp_hash=otp_hash,
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=5)
    )

    try:

        if channel == "email":

            message = Message(
                subject="Ganarogya Clinic - OTP Verification",
                recipients=[identifier],
                body=(
                    f"Hello,\n\n"
                    f"Your OTP is: {otp}\n\n"
                    f"This OTP is valid for 5 minutes.\n\n"
                    f"Thank you,\n"
                    f"Ganarogya Physiotherapy Clinic"
                )
            )

            # Send email using configured Gmail SMTP
            mail.send(message)

        elif channel == "phone":

            # Temporary development mode
            if current_app.config.get("DEBUG"):
                print(f"OTP for {identifier}: {otp}")
            else:
                raise Exception("SMS provider is not configured.")

        else:
            raise ValueError("Invalid OTP channel.")

        # Save OTP record after successful sending
        db.session.add(otp_record)
        db.session.commit()

        return otp_record

    except Exception:
        db.session.rollback()
        raise


def verify_otp(identifier, channel, purpose, entered_otp):

    otp_record = OTPVerification.query.filter_by(
        identifier=identifier,
        channel=channel,
        purpose=purpose,
        verified_at=None
    ).order_by(
        OTPVerification.created_at.desc()
    ).first()

    if not otp_record:
        return False, "OTP not found. Please request a new OTP."

    # Check OTP expiry
    if otp_record.expires_at <= datetime.now(timezone.utc):
        return False, "OTP has expired. Please request a new OTP."

    # Maximum 5 attempts allowed
    if otp_record.attempts >= 5:
        return False, "Maximum attempts reached. Request a new OTP."

    otp_record.attempts += 1

    # Check entered OTP
    if not check_password_hash(otp_record.otp_hash, entered_otp):
        db.session.commit()
        return False, "Incorrect OTP."

    # Mark OTP as verified
    otp_record.verified_at = datetime.now(timezone.utc)

    db.session.commit()

    return True, "OTP verified successfully."
