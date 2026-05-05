import os
import atexit
from flask import Flask
from flask_cors import CORS

# Import your blueprint
from auth import auth_bp, require_auth

app = Flask(__name__)
CORS(app)

# Register blueprint
app.register_blueprint(auth_bp)

# -----------------------------
# Routes
# -----------------------------
@app.route("/")
@require_auth
def home():
    return "🚀 GemScan Server is running!"

# -----------------------------
# Run App
# -----------------------------
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
