
import os
import smtplib
import ssl

from dotenv import load_dotenv

load_dotenv(override=True)

email_address = os.getenv("MAIL_USERNAME")
app_password = os.getenv("MAIL_PASSWORD")

try:
    print("STEP 1: Connecting using SSL port 465...")

    context = ssl.create_default_context()

    with smtplib.SMTP_SSL(
        "smtp.gmail.com",
        465,
        context=context,
        timeout=30
    ) as server:

        print("STEP 2: SSL connection successful")

        server.login(email_address, app_password)

        print("STEP 3: Gmail login successful")

        server.sendmail(
            email_address,
            [email_address],
            "Subject: Ganarogya SMTP Test\n\nTesting Gmail SMTP."
        )

        print("STEP 4: Email sent successfully")

except Exception as error:
    print("FAILED:", type(error).__name__, str(error))
