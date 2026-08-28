import os
from ultralytics import YOLO

# ---------------- SETTINGS ---------------- #
DATA_YAML = "data.yaml"          # your dataset yaml file
BASE_MODEL = "yolov8n.pt"        # pretrained YOLO model
EPOCHS = 10                      # change to 20 if you want
IMG_SIZE = 640
PROJECT_NAME = "runs/detect"
RUN_NAME = "vehicle_train"


def main():
    if not os.path.exists(DATA_YAML):
        print(f"ERROR: {DATA_YAML} not found.")
        print("Create data.yaml first.")
        return

    print("Starting YOLO training...")
    print(f"Using dataset config: {DATA_YAML}")
    print(f"Base model: {BASE_MODEL}")

    model = YOLO(BASE_MODEL)

    model.train(
        data=DATA_YAML,
        epochs=EPOCHS,
        imgsz=IMG_SIZE,
        project=PROJECT_NAME,
        name=RUN_NAME
    )

    best_path = os.path.join(PROJECT_NAME, RUN_NAME, "weights", "best.pt")
    last_path = os.path.join(PROJECT_NAME, RUN_NAME, "weights", "last.pt")

    print("\nTraining completed.")
    print(f"Best model path: {best_path}")
    print(f"Last model path: {last_path}")

    if os.path.exists(best_path):
        print("\nNow copy this file into your main project folder:")
        print(best_path)
    else:
        print("\nbest.pt not found. Check training logs.")


if __name__ == "__main__":
    main()