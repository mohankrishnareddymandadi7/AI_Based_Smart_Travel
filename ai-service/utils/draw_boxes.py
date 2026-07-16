"""
ai-service/utils/draw_boxes.py
OpenCV utility to draw bounding boxes on detection result images.
"""

import cv2
import os
import uuid


# Color map for vehicle classes (BGR format for OpenCV)
CLASS_COLORS = {
    "car":        (0,   255, 0),    # Green
    "truck":      (255, 128, 0),    # Orange
    "bus":        (0,   0,   255),  # Red
    "motorcycle": (255, 0,   255),  # Magenta
    "bicycle":    (0,   255, 255),  # Cyan
    "person":     (128, 0,   255),  # Purple
}

DEFAULT_COLOR = (200, 200, 200)  # Gray for unknown classes


def draw_detection_boxes(
    image_path: str,
    detections: list,
    output_dir: str
) -> str:
    """
    Draw bounding boxes and class labels on an image.

    Args:
        image_path: Absolute path to the original uploaded image
        detections: List of dicts with keys: class, confidence, bbox [x1, y1, x2, y2]
        output_dir: Directory to save the result image

    Returns:
        Filename of the saved result image (relative to output_dir)
    """
    img = cv2.imread(image_path)

    if img is None:
        raise ValueError(f"Could not load image from: {image_path}")

    for det in detections:
        cls_name   = det.get("class", "unknown").lower()
        confidence = det.get("confidence", 0.0)
        bbox       = det.get("bbox", [])

        if len(bbox) < 4:
            continue

        x1, y1, x2, y2 = int(bbox[0]), int(bbox[1]), int(bbox[2]), int(bbox[3])
        color = CLASS_COLORS.get(cls_name, DEFAULT_COLOR)

        # Draw rectangle
        cv2.rectangle(img, (x1, y1), (x2, y2), color, thickness=2)

        # Draw label background
        label = f"{cls_name} {confidence:.0%}"
        (label_w, label_h), baseline = cv2.getTextSize(
            label, cv2.FONT_HERSHEY_SIMPLEX, 0.55, 2
        )
        cv2.rectangle(
            img,
            (x1, y1 - label_h - baseline - 4),
            (x1 + label_w, y1),
            color,
            thickness=cv2.FILLED
        )

        # Draw label text
        cv2.putText(
            img, label,
            (x1, y1 - baseline - 2),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            (0, 0, 0),   # Black text on colored background
            thickness=2,
            lineType=cv2.LINE_AA
        )

    # Save result image with unique name
    result_filename = f"result_{uuid.uuid4().hex[:12]}.jpg"
    result_path = os.path.join(output_dir, result_filename)
    cv2.imwrite(result_path, img, [cv2.IMWRITE_JPEG_QUALITY, 90])

    return result_filename
