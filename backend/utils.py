import os
import smtplib
import datetime
from email.message import EmailMessage
from dotenv import load_dotenv
import uuid

# Load environment variables
load_dotenv()

MOBILE_URL = os.getenv("MOBILE_URL")
SUPPORT_EMAIL = os.getenv("SUPPORT_EMAIL")


def generate_token():
    """Generate a unique token for activation or password reset."""
    return str(uuid.uuid4())


def is_valid_email(email: str) -> bool:
    """Simple email validation."""
    return "@" in email and "." in email


def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    import bcrypt
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    """Check a password against its hash."""
    import bcrypt
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


def send_activation_email(to_email, token):
    activation_url = f"{MOBILE_URL}/activate-account?token={token}"

    msg = EmailMessage()
    msg["Subject"] = "✅ Activate Your Precious Stones App Account"
    msg["From"] = os.getenv("GMAIL_USER")
    msg["To"] = to_email

    html_content = f"""
    <html>
    <body>
        <h2>Welcome to Precious Stones App!</h2>
        <p>Click the button below to activate your account:</p>
        <a href="{activation_url}" style="padding:12px 24px; background-color:#7c3aed; color:#fff; text-decoration:none; border-radius:6px;">
            Activate Account
        </a>
        <p>This link will expire in 24 hours.</p>
    </body>
    </html>
    """
    msg.add_alternative(html_content, subtype="html")

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
        smtp.login(os.getenv("GMAIL_USER"), os.getenv("GMAIL_APP_PASSWORD"))
        smtp.send_message(msg)


def send_reset_email(to_email, token):
    reset_url = f"{MOBILE_URL}/reset-password?token={token}"

    msg = EmailMessage()
    msg["Subject"] = "🔐 Reset Your Precious Stones App Password"
    msg["From"] = os.getenv("GMAIL_USER")
    msg["To"] = to_email

    html_content = f"""
    <html>
    <body>
        <h2>Password Reset Request</h2>
        <p>You requested to reset your password for the Precious Stones app.</p>
        <p>Click the button below to create a new password:</p>
        <a href="{reset_url}" style="padding:12px 24px; background-color:#7c3aed; color:#fff; text-decoration:none; border-radius:6px;">
            Reset My Password
        </a>
        <p>This link will expire in 1 hour. If you didn't request this, ignore this email.</p>
    </body>
    </html>
    """
    msg.add_alternative(html_content, subtype="html")

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
        smtp.login(os.getenv("GMAIL_USER"), os.getenv("GMAIL_APP_PASSWORD"))
        smtp.send_message(msg)