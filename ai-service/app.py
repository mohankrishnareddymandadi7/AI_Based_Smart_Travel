"""
ai-service/app.py
Flask application factory — AI Microservice entry point.
Registers blueprints, loads ML models, starts server.
"""

import os
import sys
from flask import Flask, jsonify
from flask_cors import CORS

# Add the ai-service root to Python path for clean imports
sys.path.insert(0, os.path.dirname(__file__))

from routes.predict_routes import predict_bp
from routes.detect_routes  import detect_bp
import predict as predict_module
import detect  as detect_module


def create_app():
    """Flask application factory."""
    app = Flask(__name__)

    # ── CORS Configuration ────────────────────────────────────
    # Allow calls from the Node.js backend only
    allowed_origins = os.environ.get(
        "ALLOWED_ORIGINS",
        "http://localhost:5000,http://server:5000"
    ).split(",")

    CORS(app, origins=allowed_origins, supports_credentials=True)

    # ── Register Blueprints ───────────────────────────────────
    app.register_blueprint(predict_bp)
    app.register_blueprint(detect_bp)

    # ── Health Check ──────────────────────────────────────────
    @app.route("/health", methods=["GET"])
    def health():
        return jsonify({
            "status":  "ok",
            "service": "AI Smart Traffic Microservice",
            "models":  {
                "traffic": predict_module._model is not None,
                "yolo":    detect_module._yolo_model is not None
            }
        }), 200

    # ── Global Error Handlers ─────────────────────────────────
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"success": False, "message": "Endpoint not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(e):
        return jsonify({"success": False, "message": "Method not allowed."}), 405

    @app.errorhandler(500)
    def internal_error(e):
        return jsonify({"success": False, "message": "Internal server error."}), 500

    return app


if __name__ == "__main__":
    PORT = int(os.environ.get("PORT", 5001))

    print("🚀 Starting AI Microservice...")
    print("📦 Loading ML models...")

    # Load models at startup (not per-request)
    try:
        predict_module.load_model()
    except FileNotFoundError:
        print("⚠️  Traffic model not found. Run: python model/train_model.py")

    try:
        detect_module.load_model()
    except Exception as e:
        print(f"⚠️  YOLO model load warning: {e}")

    app = create_app()

    print(f"✅ AI Microservice running on port {PORT}")

    app.run(
        host="0.0.0.0",
        port=PORT,
        debug=os.environ.get("FLASK_ENV") != "production"
    )
