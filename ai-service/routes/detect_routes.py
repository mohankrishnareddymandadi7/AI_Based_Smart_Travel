"""
ai-service/routes/detect_routes.py
Flask Blueprint for vehicle detection endpoints.
"""

import os
import uuid
from flask import Blueprint, request
from werkzeug.utils import secure_filename
from detect import run_detection
from utils.response_helper import success_response, error_response

detect_bp = Blueprint("detect", __name__)

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")


def allowed_file(filename: str) -> bool:
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


@detect_bp.route("/detect", methods=["POST"])
def detect():
    """
    POST /detect
    Form-data: image file under field name "image"
    Returns detection results with bounding boxes and vehicle counts.
    """
    if "image" not in request.files:
        return error_response("No image file found in request. Use field name 'image'.", 400)

    file = request.files["image"]

    if file.filename == "":
        return error_response("No file selected.", 400)

    if not allowed_file(file.filename):
        return error_response(
            "Invalid file type. Allowed: jpg, jpeg, png, webp.", 400
        )

    os.makedirs(UPLOAD_DIR, exist_ok=True)

    # Save file temporarily for YOLO inference
    ext = file.filename.rsplit(".", 1)[1].lower()
    temp_filename = f"detect_{uuid.uuid4().hex[:12]}.{ext}"
    temp_path = os.path.join(UPLOAD_DIR, temp_filename)
    file.save(temp_path)

    try:
        result = run_detection(temp_path)
        return success_response(result, "Vehicle detection completed.")
    except Exception as e:
        # Clean up temp file on failure
        if os.path.exists(temp_path):
            os.remove(temp_path)
        return error_response(f"Detection failed: {str(e)}", 500)
