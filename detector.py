import os
import cv2
from ultralytics import YOLO

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "best.pt") if os.path.exists(os.path.join(BASE_DIR, "best.pt")) else os.path.join(BASE_DIR, "yolov8n.pt")
model = YOLO(MODEL_PATH)

VEHICLE_CLASSES = {"car", "truck", "bus", "motorcycle", "motorbike", "bicycle"}


def video_detection_frames(video_path):
    cap = cv2.VideoCapture(video_path)

    while True:
        success, frame = cap.read()
        if not success:
            break

        results = model(frame)
        result = results[0]
        vehicle_count = 0

        for box in result.boxes:
            cls_id = int(box.cls[0])
            class_name = str(model.names[cls_id]).lower()

            if class_name in VEHICLE_CLASSES:
                vehicle_count += 1
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                conf = float(box.conf[0])

                cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(
                    frame,
                    f"{class_name} {conf:.2f}",
                    (x1, y1 - 8),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0, 255, 0),
                    2
                )

        if vehicle_count <= 5:
            congestion = "Low"
        elif vehicle_count <= 15:
            congestion = "Moderate"
        else:
            congestion = "Heavy"

        cv2.putText(frame, f"Vehicles: {vehicle_count}", (20, 35),
                    cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 3)
        cv2.putText(frame, f"Congestion: {congestion}", (20, 75),
                    cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 0, 0), 3)

        ret, buffer = cv2.imencode(".jpg", frame)
        if not ret:
            continue

        frame_bytes = buffer.tobytes()

        yield (
            b"--frame\r\n"
            b"Content-Type: image/jpeg\r\n\r\n" + frame_bytes + b"\r\n"
        )

    cap.release()