from flask import Flask
from config import Config

from app.extensions import db, migrate, jwt, mail
from sqlalchemy import text


from flask_cors import CORS



def create_app():

    app = Flask(__name__)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "http://localhost:5173",
                    "http://127.0.0.1:5173"
                ]
            }
        }
    
    )

    # Load configuration
    app.config.from_object(Config)

    # Initialize extensions only once
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    mail.init_app(app)

    # Import models
    from app.models import (
        User,
        Patient,
        Admin,
        Doctor,
        Appointment,
        MedicalRecord,
        OTPVerification,
        PasswordHistory,
        TokenBlocklist
    )

    # Register authentication blueprint
    from app.auth import auth_bp
    app.register_blueprint(auth_bp)

    @app.route("/")
    def home():
        return {
            "message": "Welcome to Ganarogya Clinic API"
        }

    @app.route("/db-check")
    def db_check():

        try:
            db.session.execute(text("SELECT 1"))

            return {
            "message": "PostgreSQL connected successfully!"
            }

        except Exception as e:
            return {
                "message": "Database connection failed",
                "error": str(e)
            }, 500
    

    return app

