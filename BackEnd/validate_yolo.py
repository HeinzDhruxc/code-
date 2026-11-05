from pathlib import Path
from ultralytics import YOLO


BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    BASE_DIR
    / "runs"
    / "leaf_detector"
    / "weights"
    / "best.pt"
)

DATASET_YAML = BASE_DIR / "dataset" / "data.yaml"


model = YOLO(str(MODEL_PATH))

results = model.val(
    data=str(DATASET_YAML),
    split="test",
    imgsz=640,
)

print("\n========================================")
print("TEST VALIDATION COMPLETE")
print("========================================")

print(f"mAP50:     {results.box.map50:.4f}")
print(f"mAP50-95:  {results.box.map:.4f}")