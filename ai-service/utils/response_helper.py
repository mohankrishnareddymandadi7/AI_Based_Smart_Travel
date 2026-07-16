"""
ai-service/utils/response_helper.py
Standardized JSON response builder for the Flask AI microservice.
"""

from flask import jsonify


def success_response(data: dict, message: str = "Success", status_code: int = 200):
    """Return a standardized success JSON response."""
    return jsonify({
        "success": True,
        "message": message,
        "data": data
    }), status_code


def error_response(message: str, status_code: int = 500, details=None):
    """Return a standardized error JSON response."""
    body = {
        "success": False,
        "message": message
    }
    if details:
        body["details"] = details
    return jsonify(body), status_code
