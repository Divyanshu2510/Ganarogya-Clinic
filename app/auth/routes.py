
from datetime import datetime, timezone

from flask import request, jsonify
from flask_jwt_extended import create_access_token
from werkzeug.security import check_password_hash
import calendar
from app.auth import auth_bp
from app.extensions import db
from app.models.user import User
from app.services.otp_service import send_otp, verify_otp
from werkzeug.security import generate_password_hash
from app.models.otp import OTPVerification


def add_six_months(date_value):
    month = date_value.month - 1 + 6
    year = date_value.year + month // 12
    month = month % 12 + 1

    day = min(
        date_value.day,
        calendar.monthrange(year, month)[1]
    )

    return date_value.replace(
        year=year,
        month=month,
        day=day
    )


@auth_bp.route("/create-password", methods=["POST"])
def create_password():

    data = request.get_json() or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    confirm_password = data.get("confirm_password", "")

    # Check required fields
    if not email or not password or not confirm_password:
        return jsonify({
            "message": "Email, password and confirm password are required."
        }), 400

    # Check password length
    if len(password) < 8:
        return jsonify({
            "message": "Password must contain at least 8 characters."
        }), 400

    # Check password confirmation
    if password != confirm_password:
        return jsonify({
            "message": "Password and confirm password do not match."
        }), 400

    # Find patient account
    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({
            "message": "Account not found. Please register first."
        }), 404

    # Only patient registration can use this endpoint
    if user.account_type != "patient":
        return jsonify({
            "message": "This endpoint is only for patient accounts."
        }), 403

    # Prevent creating password more than once
    if user.registration_completed:
        return jsonify({
            "message": "Your account password is already created. Please login."
        }), 409

    # Confirm that the email OTP was verified
    verified_otp = OTPVerification.query.filter_by(
        identifier=email,
        channel="email",
        purpose="registration"
    ).filter(
        OTPVerification.verified_at.isnot(None)
    ).order_by(
        OTPVerification.created_at.desc()
    ).first()

    if not verified_otp:
        return jsonify({
            "message": "Please verify your email before creating a password."
        }), 403

    # Save password securely
    now = datetime.now(timezone.utc)

    user.password_hash = generate_password_hash(password)
    user.is_email_verified = True
    user.registration_completed = True

    user.password_changed_at = now
    user.password_expires_at = add_six_months(now)

    try:
        db.session.commit()

        return jsonify({
            "message": "Password created successfully. Please login.",
            "email_verified": True,
            "registration_completed": True
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "message": "Unable to create password. Please try again."
        }), 500

# -----------------------------
# PATIENT REGISTRATION
# -----------------------------

@auth_bp.route("/register", methods=["POST"])
def register():

    

    data = request.get_json() or {}

    username = (data.get("username") or "").strip().lower()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip() or None

    if not username or not email:
        return jsonify({
            "message": "Username and email are required."
        }), 400

    if "@" not in email or "." not in email:
        return jsonify({
            "message": "Enter a valid email address."
        }), 400

    existing_email = User.query.filter_by(email=email).first()
    if existing_email and existing_email.account_type != "patient":
        return jsonify({
            "message": "This email belongs to a staff account."
        }), 403

    if existing_email and existing_email.registration_completed:
        return jsonify({
            "message": "Account already exists. Please login."
        }), 409

    existing_username = User.query.filter_by(
        username=username
    ).first()

    if existing_username and existing_username.email != email:
        return jsonify({
            "message": "Username already exists."
        }), 409

    if phone:
        existing_phone = User.query.filter_by(phone=phone).first()

        if existing_phone and existing_phone.email != email:
            return jsonify({
                "message": "Phone number already exists."
            }), 409

    user = existing_email

    if not user:
        user = User(
            username=username,
            email=email,
            phone=phone,
            account_type="patient",
            is_email_verified=False,
            registration_completed=False
        )
        db.session.add(user)

    else:
        user.username = username
        user.phone = phone

    try:
        db.session.commit()

        send_otp(
            identifier=email,
            channel="email",
            purpose="registration"
        )

        return jsonify({
            "message": "OTP sent successfully.",
            "email": email,
            "next_step": "verify_email"
        }), 200

    except Exception as e:
        db.session.rollback()

        return jsonify({
            "message": "Unable to send OTP.",
            "error": str(e)
        }), 500


# -----------------------------
# VERIFY EMAIL OTP
# -----------------------------

@auth_bp.route("/verify-otp", methods=["POST"])
def verify_otp_route():

    data = request.get_json() or {}

    email = (data.get("email") or "").strip().lower()
    otp = (data.get("otp") or "").strip()

    if not email or not otp:
        return jsonify({
            "message": "Email and OTP are required."
        }), 400

    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({
            "message": "User not found."
        }), 404

    if user.is_email_verified:
        return jsonify({
            "message": "Email already verified.",
            "email_verified": True
        }), 200

    success, message = verify_otp(
        identifier=email,
        channel="email",
        purpose="registration",
        entered_otp=otp
    )

    if not success:
        return jsonify({
            "message": message,
            "email_verified": False
        }), 400

    user.is_email_verified = True
    db.session.commit()

    return jsonify({
        "message": "Email verified successfully.",
        "email_verified": True,
        "next_step": "create_password"
    }), 200


# -----------------------------
# RESEND EMAIL OTP
# -----------------------------

@auth_bp.route("/resend-otp", methods=["POST"])
def resend_otp():

    data = request.get_json() or {}

    email = (data.get("email") or "").strip().lower()

    if not email:
        return jsonify({
            "message": "Email is required."
        }), 400

    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({
            "message": "Account not found."
        }), 404

    if user.is_email_verified:
        return jsonify({
            "message": "Email is already verified.",
            "email_verified": True
        }), 400

    try:
        send_otp(
            identifier=email,
            channel="email",
            purpose="registration"
        )

        return jsonify({
            "message": "A new OTP has been sent to your email."
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "message": "Unable to resend OTP."
        }), 500


# -----------------------------
# PATIENT / STAFF LOGIN
# -----------------------------

@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json() or {}

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({
            "message": "Email and password are required."
        }), 400

    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({
            "message": "Invalid email or password."
        }), 401

    if not user.is_active:
        return jsonify({
            "message": "Account is inactive."
        }), 403

    if not user.is_email_verified:
        return jsonify({
            "message": "Please verify your email first."
        }), 403

    if not user.password_hash or not check_password_hash(
        user.password_hash, password
            ):
            return jsonify({
                "message": "Invalid email or password."
            }), 401

    
    account_type = (user.account_type or "").lower()

    if account_type == "patient":

        role = "patient"
        dashboard = "patient"

    elif account_type == "admin":

        if not user.admin:
            return jsonify({
                "message": "Staff account is not configured."
            }), 403

        role = user.admin.role.lower()

        allowed_roles = {
            "superuser",
            "supervisor",
            "manager",
            "doctor"
        }

        if role not in allowed_roles:
            return jsonify({
                "message": "Invalid staff role."
            }), 403

        dashboard = role

    else:

        return jsonify({
            "message": "Invalid account type."
        }), 403

    dashboard = role

    token = create_access_token(
        identity=str(user.id),
        additional_claims={
            "role": role
        }
    )

    return jsonify({
        "message": "Login successful.",
        "access_token": token,
        "role": role,
        "dashboard": dashboard
    }), 200
