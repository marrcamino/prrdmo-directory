import sys
import os
from flask import Flask, send_from_directory, jsonify
from flask_cors import CORS

# -----------------------------------------
# 🔧 Setup portable Python environment
# -----------------------------------------
# Move up one directory since we're now inside /api
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_PACKAGES = os.path.join(BASE_DIR, "portable-python", "Lib", "site-packages")

# Ensure portable site-packages is discoverable
if SITE_PACKAGES not in sys.path:
    sys.path.insert(0, SITE_PACKAGES)

# Add /api and base dir to sys.path for imports
API_DIR = os.path.join(BASE_DIR, "api")
if API_DIR not in sys.path:
    sys.path.insert(0, API_DIR)
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

# -----------------------------------------
# 🚀 Flask App Configuration
# -----------------------------------------
app = Flask(__name__, static_folder=os.path.join(BASE_DIR, "public"))
CORS(app, supports_credentials=True)

# Import blueprints *after* sys.path is configured
from api.employee import employee_bp
from api.employee import employee_bp
from api.division import division_bp
from api.position import position_bp

app.register_blueprint(employee_bp)
app.register_blueprint(division_bp)
app.register_blueprint(position_bp)


# -----------------------------------------
# 🧭 Utility Routes
# -----------------------------------------
@app.route("/api/location")
def get_location():
    """Return current script and directory info (for diagnostics)."""
    file_path = os.path.abspath(__file__).replace("\\", "/")
    directory = os.path.dirname(file_path)
    return jsonify({"file_path": file_path, "directory": directory})


@app.route("/")
def index():
    """Serve frontend index.html."""
    return send_from_directory(app.static_folder, "index.html")


# -----------------------------------------
# 🏁 Entry Point
# -----------------------------------------
if __name__ == "__main__":
    port = 5000
    print(f"\n🚀 Server running at http://127.0.0.1:{port}")
    print(f"📂 Base directory: {BASE_DIR}\n")
    app.run(host="127.0.0.1", port=port)
