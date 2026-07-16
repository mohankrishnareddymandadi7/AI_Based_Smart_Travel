"""
ai-service/detect.py
YOLOv8 vehicle detection logic using Ultralytics.
Loaded once at app startup for performance.
"""

import os
import time
from ultralytics import YOLO
from utils.draw_boxes import draw_detection_boxes

# ── Configuration ─────────────────────────────────────────────────────
# YOLOv8n (nano) is fastest; swap to yolov8s/m/l for better accuracy
YOLO_MODEL  = "yolov8n.pt"
UPLOAD_DIR  = os.path.join(os.path.dirname(__file__), "uploads")
CONFIDENCE  = 0.40  # Minimum detection confidence threshold

# Vehicle-related COCO class IDs in YOLOv8
VEHICLE_CLASS_IDS = {
    2:  "car",
    3:  "motorcycle",
    5:  "bus",
    7:  "truck",
    1:  "bicycle",
    0:  "person"
}

_yolo_model = None


def load_model():
    """Load YOLOv8 model (called once at app startup)."""
    global _yolo_model
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    _yolo_model = YOLO(YOLO_MODEL)   # Auto-downloads on first run
    print(f"✅ YOLOv8 model loaded: {YOLO_MODEL}")


def run_detection(image_path: str) -> dict:
    """
    Run YOLOv8 inference on an uploaded image.

    Args:
        image_path: Absolute path to the uploaded image

    Returns:
        dict with detections list, vehicle counts, processing time,
        and result image filename
    """
    global _yolo_model

    if _yolo_model is None:
        raise RuntimeError("YOLOv8 model is not loaded. Call load_model() first.")

    start_time = time.time()

    # Run inference
    results = _yolo_model(image_path, conf=CONFIDENCE, verbose=False)
    result  = results[0]

    detections = []

    for box in result.boxes:
        class_id   = int(box.cls[0])
        class_name = VEHICLE_CLASS_IDS.get(class_id)

        # Skip non-vehicle detections (e.g., buildings, trees)
        if class_name is None:
            continue

        confidence = float(box.conf[0])
        bbox       = box.xyxy[0].tolist()  # [x1, y1, x2, y2]

        detections.append({
            "class":      class_name,
            "confidence": round(confidence, 4),
            "bbox":       [round(v, 2) for v in bbox]
        })

    # Draw bounding boxes on a copy of the image
    result_filename = None
    try:
        result_filename = draw_detection_boxes(image_path, detections, UPLOAD_DIR)
    except Exception as draw_err:
        print(f"Warning: Could not draw bounding boxes: {draw_err}")

    processing_time = int((time.time() - start_time) * 1000)  # milliseconds

    return {
        "detections":       detections,
        "resultImagePath":  result_filename,
        "processingTime":   processing_time,
        "totalDetections":  len(detections)
    }
