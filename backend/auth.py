import os
import uuid
import bcrypt
import datetime
import jwt
import requests
from urllib.parse import urlencode
from flask import Blueprint, request, redirect, jsonify, g
from functools import wraps

from utils import (
    send_reset_email,
    send_activation_email,
    hash_password,
    verify_password,
    generate_token,
)
from tokens import (
    create_access_token,
    save_refresh_token,
    validate_refresh_token,
    revoke_refresh_token,
    decode_access_token,
)
from db import get_db

from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

auth_bp = Blueprint("auth", __name__)
limiter = Limiter(key_func=get_remote_address)

# ---- ENV ----
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
REDIRECT_URI = os.getenv("REDIRECT_URI")
MOBILE_URL = os.getenv("MOBILE_URL")

def require_auth(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            return jsonify({"error": "Missing or invalid Authorization header"}), 401

        token = auth_header.split(" ", 1)[1]
        try:
            payload = decode_access_token(token)
            g.user_id = payload["user_id"]  # attach user_id to Flask global
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Access token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid access token"}), 401

        return f(*args, **kwargs)
    return wrapper

# =========================
# Google OAuth login/signup
# =========================
@auth_bp.route("/auth/login")
@limiter.limit("10 per minute")
def login():
    params = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "offline",
        "prompt": "consent",
    }
    return redirect(f"https://accounts.google.com/o/oauth2/auth?{urlencode(params)}")

@auth_bp.route("/auth/callback")
@limiter.limit("10 per minute")
def callback():
    code = request.args.get("code")
    if not code:
        return jsonify({"error": "Missing code"}), 400

    token_url = "https://oauth2.googleapis.com/token"
    data = {
        "code": code,
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "redirect_uri": REDIRECT_URI,
        "grant_type": "authorization_code",
    }
    resp = requests.post(token_url, data=data).json()
    access_token = resp.get("access_token")
    # google_refresh_token = resp.get("refresh_token")  # (Optional) store if you need Google's APIs later.

    if not access_token:
        return jsonify({"error": "Failed to exchange code for token"}), 400

    user_info = requests.get(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        headers={"Authorization": f"Bearer {access_token}"},
    ).json()

    email = user_info.get("email")
    google_id = user_info.get("id")
    profile_pic = user_info.get("picture")
    first_name = user_info.get("given_name")
    last_name = user_info.get("family_name")

    if not email:
        return jsonify({"error": "Failed to get email from Google"}), 400

    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id, username FROM users WHERE email = %s", (email,))
        user = cur.fetchone()

        if not user:
            # Create new user (username initially NULL)
            cur.execute(
                """
                INSERT INTO users (email, google_id, first_name, last_name, is_active)
                VALUES (%s, %s, %s, %s, TRUE) RETURNING id, username
                """,
                (email, google_id, first_name, last_name),
            )
            user_id, username = cur.fetchone()
            conn.commit()
        else:
            user_id, username = user

        # Determine if username is missing
        needs_username = username is None

        # Issue tokens
        access_jwt = create_access_token(user_id)
        refresh_token = save_refresh_token(conn, user_id)

        cur.close()
    finally:
        conn.close()

    # For mobile deep-link, prefer fragment to avoid logs/sniffing (? still visible, but better than query)
    # preciousstones://google-callback#access_token=...&refresh_token=...&profile_pic=...
    return redirect(
        f"{MOBILE_URL}/google-callback"
        f"#access_token={access_jwt}&refresh_token={refresh_token}"
        f"&profile_pic={profile_pic or ''}"
        f"&needs_username={'true' if needs_username else 'false'}"
    )

# =========================
# Manual Signup (Username/Email/Password)
# =========================
@auth_bp.route("/auth/signup_credentials", methods=["POST"])
@limiter.limit("5 per minute")
def signup_credentials():
    data = request.json or {}
    first_name = data.get("first_name")
    last_name = data.get("last_name")
    email = data.get("email")
    username = data.get("username")
    password = data.get("password")

    if not all([first_name, last_name, email, username, password]):
        return jsonify({"error": "All fields are required"}), 400

    password_hash = hash_password(password)
    activation_token = generate_token()
    expires_at = datetime.datetime.utcnow() + datetime.timedelta(hours=24)

    conn = get_db()
    try:
        cur = conn.cursor()
        # Uniqueness check
        cur.execute(
            "SELECT 1 FROM users WHERE email = %s OR username = %s",
            (email, username),
        )
        if cur.fetchone():
            return jsonify({"error": "Email or username already in use"}), 409

        cur.execute(
            """
            INSERT INTO users (first_name, last_name, email, username, password_hash, is_active)
            VALUES (%s, %s, %s, %s, %s, FALSE) RETURNING id
            """,
            (first_name, last_name, email, username, password_hash)
        )
        user_id = cur.fetchone()[0]

        cur.execute(
            """
            INSERT INTO account_activations (user_id, activation_token, expires_at)
            VALUES (%s, %s, %s)
            """,
            (user_id, activation_token, expires_at)
        )

        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close()
        conn.close()

    # Send email after DB commit
    try:
        send_activation_email(email, activation_token)
    except Exception:
        # Don't leak email errors to clients; account still created.
        pass

    return jsonify({"message": "Account created. Please check your email to activate your account."}), 201

# =========================
# Activate Account (Token-based)
# =========================
@auth_bp.route("/auth/activate_account", methods=["GET"])
def activate_account():
    token = request.args.get("token")
    if not token:
        return jsonify({"error": "Missing token"}), 400

    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT user_id, expires_at FROM account_activations WHERE activation_token = %s",
            (token,)
        )
        row = cur.fetchone()
        if not row:
            return jsonify({"error": "Invalid token"}), 400

        user_id, expires_at = row
        if datetime.datetime.utcnow() > expires_at:
            return jsonify({"error": "Activation token expired"}), 400

        cur.execute("UPDATE users SET is_active = TRUE WHERE id = %s", (user_id,))
        cur.execute("DELETE FROM account_activations WHERE activation_token = %s", (token,))
        conn.commit()
        cur.close()
    finally:
        conn.close()

    return redirect(f"{MOBILE_URL}/activation-success")

# =========================
# Username/Email + Password Login
# =========================
@auth_bp.route("/auth/login_credentials", methods=["POST"])
@limiter.limit("5 per minute")
def login_credentials():
    data = request.json or {}
    identifier = data.get("username") or data.get("email") or data.get("identifier")
    password = data.get("password")

    if not identifier or not password:
        return jsonify({"error": "Missing username/email or password"}), 400

    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            SELECT id, password_hash, is_active
            FROM users
            WHERE username = %s OR email = %s
            """,
            (identifier, identifier),
        )
        user = cur.fetchone()
        if not user:
            return jsonify({"error": "Invalid credentials"}), 401

        user_id, password_hash_value, is_active = user
        if not is_active:
            return jsonify({"error": "Account is not activated. Check your email."}), 403

        if not verify_password(password, password_hash_value):
            return jsonify({"error": "Invalid credentials"}), 401

        access_jwt = create_access_token(user_id)
        refresh_token = save_refresh_token(conn, user_id)
        cur.close()
    finally:
        conn.close()

    return jsonify({
        "message": "Login successful",
        "user_id": user_id,
        "access_token": access_jwt,
        "refresh_token": refresh_token
    })

# =========================
# Complete Account
# =========================
@auth_bp.route("/auth/complete_account", methods=["PATCH"])
@require_auth
def complete_account():
    data = request.json or {}
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    conn = get_db()
    try:
        cur = conn.cursor()
        # Check if username is already taken
        cur.execute("SELECT 1 FROM users WHERE username = %s", (username,))
        if cur.fetchone():
            return jsonify({"error": "Username already taken"}), 409

        # Check if user already completed their account
        cur.execute("SELECT username, password_hash FROM users WHERE id = %s", (g.user_id,))
        row = cur.fetchone()
        if not row:
            return jsonify({"error": "User not found"}), 404

        current_username, current_password_hash = row
        if current_username is not None and current_password_hash is not None:
            return jsonify({"error": "Account already completed"}), 400

        # Update both username and password
        new_hash = hash_password(password)
        cur.execute(
            "UPDATE users SET username = %s, password_hash = %s WHERE id = %s",
            (username, new_hash, g.user_id),
        )
        conn.commit()
        cur.close()
    finally:
        conn.close()

    return jsonify({"message": "Account completed successfully", "username": username})

# =========================
# Change Username
# =========================
@auth_bp.route("/auth/change_username", methods=["PATCH"])
@require_auth
def change_username():
    data = request.json or {}
    new_username = data.get("username")
    if not new_username:
        return jsonify({"error": "Missing new username"}), 400

    conn = get_db()
    try:
        cur = conn.cursor()
        # Check if username is already taken
        cur.execute("SELECT 1 FROM users WHERE username = %s", (new_username,))
        if cur.fetchone():
            return jsonify({"error": "Username already taken"}), 409

        cur.execute(
            "UPDATE users SET username = %s WHERE id = %s",
            (new_username, g.user_id),
        )
        conn.commit()
        cur.close()
    finally:
        conn.close()

    return jsonify({"message": "Username updated successfully", "username": new_username})

# =========================
# Change Password
# =========================
@auth_bp.route("/auth/change_password", methods=["PATCH"])
@require_auth
def change_password():
    data = request.json or {}
    old_password = data.get("old_password")
    new_password = data.get("new_password")

    if not old_password or not new_password:
        return jsonify({"error": "Missing old or new password"}), 400

    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute("SELECT password_hash FROM users WHERE id = %s", (g.user_id,))
        row = cur.fetchone()
        if not row or not row[0]:
            return jsonify({"error": "This account has no password (Google login only)."}), 400

        password_hash = row[0]
        if not verify_password(old_password, password_hash):
            return jsonify({"error": "Old password is incorrect"}), 401

        new_hash = hash_password(new_password)
        cur.execute("UPDATE users SET password_hash = %s WHERE id = %s", (new_hash, g.user_id))
        conn.commit()
        cur.close()
    finally:
        conn.close()

    return jsonify({"message": "Password updated successfully"})

# =========================
# Forgot Password
# =========================
@auth_bp.route("/auth/forgot_password", methods=["POST"])
@limiter.limit("3 per hour")
def forgot_password():
    data = request.json or {}
    email = data.get("email")
    if not email:
        return jsonify({"error": "Missing email"}), 400

    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id FROM users WHERE email = %s", (email,))
        user = cur.fetchone()
        if not user:
            return jsonify({"error": "User not found"}), 404
        user_id = user[0]

        reset_token = str(uuid.uuid4())
        expires_at = datetime.datetime.utcnow() + datetime.timedelta(hours=1)
        cur.execute(
            "INSERT INTO password_resets (user_id, reset_token, expires_at) VALUES (%s,%s,%s)",
            (user_id, reset_token, expires_at),
        )
        conn.commit()
        cur.close()
    finally:
        conn.close()

    try:
        send_reset_email(email, reset_token)
    except Exception:
        pass

    return jsonify({"message": "Reset email sent"})

# =========================
# Reset Password
# =========================
@auth_bp.route("/auth/reset_password", methods=["POST"])
@limiter.limit("3 per hour")
def reset_password():
    data = request.json or {}
    token = data.get("reset_token")
    new_password = data.get("new_password")
    if not token or not new_password:
        return jsonify({"error": "Missing token or new password"}), 400

    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT user_id, expires_at FROM password_resets WHERE reset_token = %s",
            (token,),
        )
        row = cur.fetchone()
        if not row:
            return jsonify({"error": "Invalid token"}), 400

        user_id, expires_at = row
        if datetime.datetime.utcnow() > expires_at:
            return jsonify({"error": "Token expired"}), 400

        new_hash = hash_password(new_password)
        cur.execute("UPDATE users SET password_hash = %s WHERE id = %s", (new_hash, user_id))
        cur.execute("DELETE FROM password_resets WHERE reset_token = %s", (token,))
        conn.commit()
        cur.close()
    finally:
        conn.close()

    return jsonify({"message": "Password reset successful"})

# =========================
# Delete account
# =========================
@auth_bp.route("/auth/delete_account", methods=["DELETE"])
@require_auth
def delete_account():
    conn = get_db()
    try:
        cur = conn.cursor()
        # Optionally: cascade delete from related tables (password_resets, refresh_tokens, etc.)
        cur.execute("DELETE FROM refresh_tokens WHERE user_id = %s", (g.user_id,))
        cur.execute("DELETE FROM password_resets WHERE user_id = %s", (g.user_id,))
        cur.execute("DELETE FROM account_activations WHERE user_id = %s", (g.user_id,))
        cur.execute("DELETE FROM users WHERE id = %s", (g.user_id,))
        conn.commit()
        cur.close()
    finally:
        conn.close()

    return jsonify({"message": "Account deleted successfully"})

# =========================
# Refresh Access Token
# =========================
@auth_bp.route("/auth/refresh_token", methods=["POST"])
@limiter.limit("10 per minute")
def refresh_token():
    data = request.json or {}
    rtoken = data.get("refresh_token")
    if not rtoken:
        return jsonify({"error": "Missing refresh token"}), 400

    conn = get_db()
    try:
        user_id, err = validate_refresh_token(conn, rtoken)
        if err:
            return jsonify({"error": err}), 401

        # (Optional) rotate the refresh token to improve security:
        # revoke_refresh_token(conn, rtoken)
        # new_refresh = save_refresh_token(conn, user_id)

        new_access = create_access_token(user_id)
    finally:
        conn.close()

    return jsonify({
        "access_token": new_access,
        # "refresh_token": new_refresh   # uncomment if rotating
    })
