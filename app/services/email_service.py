from flask_mail import Message
from app.extensions import mail


def send_login_success_email(user):

    if not user.email:
        return

    message = Message(
        subject="Ganarogya Clinic - Login Successful",
        recipients=[user.email],
        body=f"""
Hello {user.username or 'Patient'},

Your login to Ganarogya Physiotherapy Clinic was successful.

Your account details:
Email: {user.email}

If you did not perform this login, please contact the clinic.

Thank you,
Ganarogya Physiotherapy Clinic
"""
    )

    mail.send(message)