from flask import Flask
from flask_mail import Mail, Message
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)

app.config["MAIL_SERVER"] = os.getenv("MAIL_SERVER")
app.config["MAIL_PORT"] = int(os.getenv("MAIL_PORT", 587))
app.config["MAIL_USE_TLS"] = True
app.config["MAIL_USE_SSL"] = False
app.config["MAIL_USERNAME"] = os.getenv("MAIL_USERNAME")
app.config["MAIL_PASSWORD"] = os.getenv("MAIL_PASSWORD")
app.config["MAIL_DEFAULT_SENDER"] = os.getenv("MAIL_USERNAME")
app.config["MAIL_TIMEOUT"] = 20

mail = Mail(app)

with app.app_context():

    message = Message(
        subject="Ganarogya SMTP Test",
        recipients=[os.getenv("MAIL_USERNAME")],
        body="Congratulations! Your Gmail SMTP setup is working."
    )

    mail.send(message)

    print("Email sent successfully!")