from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import uuid
import json
import math
import cv2
import numpy as np
import tensorflow as tf

try:
    from ultralytics import YOLO
except ImportError:
    YOLO = None

app = Flask(__name__)
CORS(app)


@app.route('/')
def home():
    return "Backend is running!"


# =========================================================
# PATH CONFIGURATION
# =========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

UPLOAD_FOLDER = os.path.join(BASE_DIR, "Uploads", "temp_images")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

MODEL_DIR = os.path.join(BASE_DIR, "Model")

UPPER_MODEL_PATH = os.path.join(MODEL_DIR, "upper_middle_model.keras")
LOWER_MODEL_PATH = os.path.join(MODEL_DIR, "lower_model.keras")
VALIDATOR_MODEL_PATH = os.path.join(MODEL_DIR, "validator_model.keras")


# =========================================================
# CNN MODEL LOADING
# =========================================================

validator_model = tf.keras.models.load_model(VALIDATOR_MODEL_PATH)
upper_model = tf.keras.models.load_model(UPPER_MODEL_PATH)
lower_model = tf.keras.models.load_model(LOWER_MODEL_PATH)

with open(os.path.join(MODEL_DIR, "upper_middle_classes.json"), "r", encoding="utf-8") as f:
    upper_middle_classes_data = json.load(f)

with open(os.path.join(MODEL_DIR, "lower_classes.json"), "r", encoding="utf-8") as f:
    lower_classes_data = json.load(f)

with open(os.path.join(MODEL_DIR, "validator_classes.json"), "r", encoding="utf-8") as f:
    validator_classes_data = json.load(f)

# The training class JSON files are expected to be dictionaries keyed by class name.
upper_middle_classes = (
    list(upper_middle_classes_data.keys())
    if isinstance(upper_middle_classes_data, dict)
    else list(upper_middle_classes_data)
)
lower_classes = (
    list(lower_classes_data.keys())
    if isinstance(lower_classes_data, dict)
    else list(lower_classes_data)
)
validator_classes = (
    list(validator_classes_data.keys())
    if isinstance(validator_classes_data, dict)
    else list(validator_classes_data)
)


def cnn_detect_leaf(path, model, class_names):
    """Classify a validated image and return the predicted label/confidence."""
    img = tf.keras.preprocessing.image.load_img(path, target_size=(224, 224))
    img_array = tf.keras.preprocessing.image.img_to_array(img)
    img_array = img_array / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    prediction = model.predict(img_array, verbose=0)
    confidence = float(np.max(prediction))
    label = class_names[int(np.argmax(prediction))]

    return {
        "label": label,
        "confidence": round(confidence, 4)
    }


# =========================================================
# YOLO LEAF DETECTION MODEL (USED BY TREE VIDEO VALIDATION)
# =========================================================

YOLO_MODEL_PATH = os.path.join(
    BASE_DIR, "Yolo-leaf", "runs", "leaf_detector-7", "weights", "best.pt"
)

yolo_model = None
if YOLO is not None and os.path.exists(YOLO_MODEL_PATH):
    try:
        yolo_model = YOLO(YOLO_MODEL_PATH)
        print("YOLO model loaded successfully!")
    except Exception as error:
        print("YOLO model could not be loaded:", error)
else:
    print("YOLO model is currently unavailable.")


def yolo_detect_leaves(image_path, confidence_threshold=0.25):
    """Detect leaves in an image using YOLO."""
    if yolo_model is None:
        raise RuntimeError("YOLO model is unavailable on this backend.")

    results = yolo_model.predict(
        source=image_path,
        conf=confidence_threshold,
        verbose=False
    )

    detections = []
    for result in results:
        if result.boxes is None:
            continue

        for box in result.boxes:
            class_id = int(box.cls[0])
            confidence = float(box.conf[0])
            x1, y1, x2, y2 = box.xyxy[0].tolist()

            detections.append({
                "class_id": class_id,
                "class_name": yolo_model.names[class_id],
                "confidence": round(confidence, 3),
                "box": {
                    "x1": int(x1),
                    "y1": int(y1),
                    "x2": int(x2),
                    "y2": int(y2)
                }
            })

    return {"leaf_count": len(detections), "detections": detections}


# =========================================================
# TREE VIDEO VALIDATION CONFIGURATION
# =========================================================

VIDEO_TARGET_FPS = 2
VIDEO_MIN_SECONDS = 4.5
VIDEO_MAX_SECONDS = 6.0
VIDEO_YOLO_CONFIDENCE = 0.25
MIN_FRAME_DETECTION_RATIO = 0.50
MIN_AVERAGE_CONFIDENCE = 0.25


def extract_validation_frames(video_path, output_dir):
    os.makedirs(output_dir, exist_ok=True)
    cap = cv2.VideoCapture(video_path)

    if not cap.isOpened():
        raise ValueError("Unable to open uploaded video.")

    fps = cap.get(cv2.CAP_PROP_FPS)
    if fps <= 0:
        cap.release()
        raise ValueError("Unable to determine video FPS.")

    frame_interval = max(1, round(fps / VIDEO_TARGET_FPS))
    frame_index = 0
    saved_count = 0

    while True:
        success, frame = cap.read()
        if not success:
            break

        if frame_index % frame_interval == 0:
            frame_path = os.path.join(output_dir, f"frame_{saved_count:05d}.jpg")
            if cv2.imwrite(frame_path, frame, [cv2.IMWRITE_JPEG_QUALITY, 95]):
                saved_count += 1

        frame_index += 1

    cap.release()
    return saved_count


def get_video_metadata(video_path):
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError("Unable to read uploaded video.")

    fps = cap.get(cv2.CAP_PROP_FPS)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    if fps <= 0:
        cap.release()
        raise ValueError("Invalid video FPS.")

    duration = total_frames / fps
    cap.release()

    return {"fps": fps, "total_frames": total_frames, "duration": duration}


def verify_tree_video(video_path):
    metadata = get_video_metadata(video_path)
    duration = metadata["duration"]

    print("========== VIDEO METADATA ==========")
    print("FPS:", metadata["fps"])
    print("Total Frames:", metadata["total_frames"])
    print("Duration:", round(duration, 2))
    print("====================================")

    if duration < VIDEO_MIN_SECONDS or duration > VIDEO_MAX_SECONDS:
        return {
            "verified": False,
            "reason": "invalid_duration",
            "duration_seconds": round(duration, 2),
            "frames_analyzed": 0,
            "frames_with_leaves": 0,
            "frame_detection_ratio": 0,
            "total_leaf_detections": 0,
            "average_confidence": 0
        }

    if yolo_model is None:
        return {
            "verified": False,
            "reason": "yolo_unavailable",
            "duration_seconds": round(duration, 2),
            "frames_analyzed": 0,
            "frames_with_leaves": 0,
            "frame_detection_ratio": 0,
            "total_leaf_detections": 0,
            "average_confidence": 0
        }

    validation_dir = os.path.join(UPLOAD_FOLDER, f"video_validation_{uuid.uuid4()}")
    os.makedirs(validation_dir, exist_ok=True)

    try:
        frames_analyzed = extract_validation_frames(video_path, validation_dir)
        if frames_analyzed == 0:
            return {
                "verified": False,
                "reason": "no_frames_extracted",
                "duration_seconds": round(duration, 2),
                "frames_analyzed": 0,
                "frames_with_leaves": 0,
                "frame_detection_ratio": 0,
                "total_leaf_detections": 0,
                "average_confidence": 0
            }

        frames_with_leaves = 0
        total_detections = 0
        confidence_values = []

        frame_files = sorted(
            name for name in os.listdir(validation_dir)
            if name.lower().endswith((".jpg", ".jpeg", ".png"))
        )

        for frame_name in frame_files:
            frame_path = os.path.join(validation_dir, frame_name)
            result = yolo_detect_leaves(frame_path, VIDEO_YOLO_CONFIDENCE)
            leaf_count = result["leaf_count"]
            print(f"{frame_name}: {leaf_count} leaf detection(s)")

            if leaf_count > 0:
                frames_with_leaves += 1
                total_detections += leaf_count
                confidence_values.extend(
                    detection["confidence"] for detection in result["detections"]
                )

        frame_detection_ratio = frames_with_leaves / frames_analyzed
        average_confidence = (
            sum(confidence_values) / len(confidence_values)
            if confidence_values else 0
        )

        verified = (
            frame_detection_ratio >= MIN_FRAME_DETECTION_RATIO
            and average_confidence >= MIN_AVERAGE_CONFIDENCE
        )

        print("========== VERIFICATION ==========")
        print("Frames analyzed:", frames_analyzed)
        print("Frames with leaves:", frames_with_leaves)
        print("Frame detection ratio:", round(frame_detection_ratio, 3))
        print("Total leaf detections:", total_detections)
        print("Average confidence:", round(average_confidence, 3))
        print("Verified:", verified)
        print("==================================")

        return {
            "verified": verified,
            "reason": "verified" if verified else "insufficient_leaf_evidence",
            "duration_seconds": round(duration, 2),
            "frames_analyzed": frames_analyzed,
            "frames_with_leaves": frames_with_leaves,
            "frame_detection_ratio": round(frame_detection_ratio, 3),
            "total_leaf_detections": total_detections,
            "average_confidence": round(average_confidence, 3)
        }

    finally:
        for filename in os.listdir(validation_dir):
            file_path = os.path.join(validation_dir, filename)
            if os.path.isfile(file_path):
                os.remove(file_path)
        os.rmdir(validation_dir)


# =========================================================
# IMAGE VALIDATION HELPERS
# =========================================================

def is_blurry(path):
    img = cv2.imread(path, 0)
    if img is None:
        return True

    variance = cv2.Laplacian(img, cv2.CV_64F).var()
    print(f"Laplacian variance = {variance:.2f}")
    return variance < 40


def validate_image(path):
    result = cnn_detect_leaf(path, validator_model, validator_classes)
    print("========== VALIDATOR RESULT ==========")
    print(result)
    print("======================================")

    if result["label"] == "Not_Citrus_Hystrix":
        return False
    if result["label"] == "Citrus_Hystrix":
        return True
    return False


def validate_soil(data):
    if not data.get("soilType"):
        return False, "Soil type required"
    if data.get("ph") is None or data.get("organicMatter") is None or data.get("drainage") is None:
        return False, "Complete soil inputs required"
    return True, "OK"


def validate_climate(data):
    required = ["temperature", "humidity", "rainfall", "elevation"]
    for field in required:
        if data.get(field) is None:
            return False, f"{field} required"
    return True, "OK"


# =========================================================
# SCORING + NORMALIZATION
# =========================================================

LEAF_SCORES = {
    "healthy": 1.00,
    "nutrient deficiency": 0.65,
    "insect bites": 0.65,
    "general disease or stress symptoms": 0.50,
    "physical damage or structural abnormality": 0.50
}

# Soil identifiers follow the app's ribbon-test categories:
# loam = short ribbon, silt = medium ribbon, clay = long ribbon,
# sand = no ribbon. Scores are percentages before pH adjustment.
SOIL_TYPE_BASE_SCORES = {
    "loam": 90,
    "silt": 65,
    "clay": 50,
    "sand": 35,
    "sandy": 35,
    # Legacy aliases retained for compatibility with older clients.
    "sandy loam": 90,
    "silt loam": 65,
    "clay loam": 50,
}


def normalize_text(value):
    """Normalize a label for reliable case/spacing/underscore matching."""
    return " ".join(
        str(value or "")
        .replace("_", " ")
        .replace("-", " ")
        .strip()
        .lower()
        .split()
    )


def canonical_leaf_label(label):
    """Standardize known CNN label variations."""
    text = normalize_text(label)
    if not text:
        return ""

    if "nutrient" in text and "deficien" in text:
        return "nutrient deficiency"
    if "insect" in text or "bite" in text or "pest" in text:
        return "insect bites"
    if "physical damage" in text or "structural abnormality" in text:
        return "physical damage or structural abnormality"
    if "disease" in text or "stress" in text:
        return "general disease or stress symptoms"
    if "healthy" in text and "unhealthy" not in text:
        return "healthy"
    return text


def leaf_score_for_label(label):
    return LEAF_SCORES.get(canonical_leaf_label(label), 0.0)


def normalize_leaf_score(value):
    """
    Convert legacy 0-1 values or percentage values to a 0-1 fraction.
    For backward compatibility, a value <= 1 is interpreted as 0-1.
    """
    try:
        number = float(value)
    except (TypeError, ValueError):
        return 0.0

    if not math.isfinite(number):
        return 0.0

    if number > 1:
        number /= 100.0

    return max(0.0, min(number, 1.0))


def extract_leaf_labels(leaf_input):
    """Extract labels from a single label or nested canopy-assessment objects."""
    labels = []

    def collect(item):
        if isinstance(item, str):
            if item.strip():
                labels.append(item)
            return

        if isinstance(item, list):
            for child in item:
                collect(child)
            return

        if isinstance(item, dict):
            # Read an explicit label on this record once. Do not then count a
            # nested copy of the same image result a second time.
            label = (
                item.get("label")
                or item.get("leafLabel")
                or item.get("classification")
            )
            has_label = isinstance(label, str) and bool(label.strip())
            if has_label:
                labels.append(label)

            # Support wrapper objects containing arrays of canopy assessments.
            for key in (
                "assessments", "leafAssessments", "canopyAssessments",
                "canopies", "results", "items"
            ):
                if key in item:
                    collect(item[key])

            # Some callers wrap the image result only in a `leaf` property.
            if not has_label and "leaf" in item:
                collect(item["leaf"])

    collect(leaf_input)
    return labels


def aggregate_leaf_score(leaf_input):
    """Average the known class scores across assessed canopies (0-1)."""
    labels = extract_leaf_labels(leaf_input)
    scores = [
        leaf_score_for_label(label)
        for label in labels
        if canonical_leaf_label(label) in LEAF_SCORES
    ]
    if not scores:
        return None
    return sum(scores) / len(scores)


def score_in_ranges(value, ideal, acceptable, limits):
    """Return a normalized environmental factor score from 0.25 to 1.00."""
    low_ideal, high_ideal = ideal
    low_ok, high_ok = acceptable
    low_limit, high_limit = limits

    if low_ideal <= value <= high_ideal:
        return 1.00
    if low_ok <= value <= high_ok:
        return 0.80
    if low_limit <= value <= high_limit:
        return 0.50
    return 0.25


def compute_score(leaf_score, soil, climate):
    """
    Return final, leaf, soil, and climate scores as percentages (0-100).

    Final weighting remains: leaf 40%, soil 30%, climate 30%.
    Soil score is the same base-score plus pH adjustment used by the app. Temperature, humidity,
    and annual rainfall use the existing relative climate weights 0.30,
    0.25, and 0.25. Elevation is accepted by the API but not included
    in the score until a project-approved elevation suitability range
    has been defined; available climate weights are renormalized.
    """
    leaf_fraction = normalize_leaf_score(leaf_score)

    # -------------------------
    # SOIL SCORE
    # -------------------------
    # Match services/scoring.ts getSoilScore() so the soil screen and
    # final result use the same category scores and pH adjustment.
    soil_type = normalize_text(soil.get("soilType"))
    soil_base_score = SOIL_TYPE_BASE_SCORES.get(soil_type)
    if soil_base_score is None:
        raise ValueError(
            f"Unsupported soil/ribbon category: {soil.get('soilType')!r}"
        )

    ph = float(soil["ph"])
    soil_adjusted_score = soil_base_score + (10 if ph == 7.0 else -10)
    soil_adjusted_score = max(0.0, min(100.0, soil_adjusted_score))
    soil_fraction = soil_adjusted_score / 100.0

    # -------------------------
    # CLIMATE FACTOR SCORES
    # -------------------------
    temperature = float(climate["temperature"])
    humidity = float(climate["humidity"])
    rainfall = float(climate["rainfall"])

    temp_score = score_in_ranges(
        temperature,
        ideal=(23.0, 30.0),
        acceptable=(20.0, 35.0),
        limits=(10.0, 42.0)
    )

    humidity_score = score_in_ranges(
        humidity,
        ideal=(75.0, 85.0),
        acceptable=(65.0, 90.0),
        limits=(20.0, 100.0)
    )

    # This score assumes rainfall is annual total in mm/year.
    rainfall_score = score_in_ranges(
        rainfall,
        ideal=(1500.0, 2500.0),
        acceptable=(1000.0, 3000.0),
        limits=(200.0, 4000.0)
    )

    climate_factors = [
        (temp_score, 0.30),
        (humidity_score, 0.25)
    ]

    # OpenWeather current-condition precipitation is not the same as annual
    # rainfall. Only use the annual-rainfall criterion when the request marks
    # the value as annual/yearly; otherwise omit it and renormalize available
    # climate weights rather than comparing (for example) 2 mm/hour with
    # an annual target of 1,500-2,500 mm/year.
    rainfall_period = normalize_text(
        climate.get("rainfallPeriod") or climate.get("rainfallUnit") or ""
    )
    rainfall_is_annual = rainfall_period in (
        "annual", "yearly", "per year", "mm year", "mm/year", "mm per year"
    )
    if rainfall_is_annual:
        climate_factors.append((rainfall_score, 0.25))

    # Elevation weight 0.20 is deliberately not used without an agreed
    # suitability range. If the project defines one later, it can be added
    # as a fourth climate factor with weight 0.20.
    climate_weight_sum = sum(weight for _, weight in climate_factors)
    climate_fraction = sum(
        score * weight for score, weight in climate_factors
    ) / climate_weight_sum

    # -------------------------
    # FINAL SCORE (0-100)
    # -------------------------
    final_fraction = (
        leaf_fraction * 0.40
        + soil_fraction * 0.30
        + climate_fraction * 0.30
    )

    # Defensive clamp: public scores must never be below 0 or above 100.
    final_fraction = max(0.0, min(final_fraction, 1.0))

    return (
        round(final_fraction * 100.0, 2),
        round(leaf_fraction * 100.0, 2),
        round(soil_fraction * 100.0, 2),
        round(climate_fraction * 100.0, 2)
    )


def rule_based(score):
    if score >= 80:
        return "High Suitability"
    if score >= 60:
        return "Moderate Suitability"
    return "Low Suitability"


# =========================================================
# RECOMMENDATION ENGINE
# =========================================================

def generate_recommendations(leaf, soil, climate):
    """Generate multiple input-driven strengths, risks, and actions."""
    strengths = []
    recommendations = []
    risks = []

    def add_unique(target, message):
        if message and message not in target:
            target.append(message)

    # -------------------------
    # LEAF / ALL CANOPIES
    # -------------------------
    raw_labels = extract_leaf_labels(leaf)
    labels = [canonical_leaf_label(item) for item in raw_labels]
    known_labels = [item for item in labels if item in LEAF_SCORES]
    unhealthy_labels = [item for item in known_labels if item != "healthy"]

    if known_labels and not unhealthy_labels:
        add_unique(
            strengths,
            "All submitted canopy classifications are Healthy. Keep monitoring new growth; healthy-looking leaves do not by themselves guarantee overall site suitability."
        )
    elif "healthy" in known_labels and unhealthy_labels:
        add_unique(
            strengths,
            "At least one assessed canopy was classified as Healthy. Maintain that condition while addressing the unhealthy findings below."
        )

    if "nutrient deficiency" in unhealthy_labels:
        add_unique(
            recommendations,
            "Check soil pH and, where possible, conduct a soil nutrient test before choosing a fertilizer or nutrient amendment."
        )
        add_unique(
            recommendations,
            "Monitor newly developing leaves after corrective management to see whether symptoms improve."
        )
        add_unique(
            risks,
            "Possible outcome: Persistent nutrient deficiency may affect leaf development and reduce plant vigor."
        )

    if "insect bites" in unhealthy_labels:
        add_unique(
            recommendations,
            "Inspect the upper, middle, and lower canopy for live pests and new feeding damage."
        )
        add_unique(
            recommendations,
            "Remove severely damaged plant material when appropriate and maintain good plant hygiene."
        )
        add_unique(
            recommendations,
            "Use an appropriate pest-control method only when needed; follow the product label and local guidance."
        )
        add_unique(
            risks,
            "Possible outcome: Continuing pest activity may cause additional leaf damage and reduce plant vigor."
        )

    if "general disease or stress symptoms" in unhealthy_labels:
        add_unique(
            recommendations,
            "Inspect affected leaves for spreading symptoms and monitor the plant for changes."
        )
        add_unique(
            recommendations,
            "Avoid waterlogging and improve airflow around the canopy where appropriate."
        )
        add_unique(
            risks,
            "Possible outcome: Unmanaged disease or environmental stress may cause further leaf damage; the visual classification alone does not confirm a specific pathogen."
        )

    if "physical damage or structural abnormality" in unhealthy_labels:
        add_unique(
            recommendations,
            "Inspect the affected canopy for broken, torn, or mechanically damaged tissue and protect it from additional damage."
        )
        add_unique(
            recommendations,
            "Monitor new growth to check whether the plant is recovering."
        )
        add_unique(
            risks,
            "Possible outcome: Continued physical damage may interfere with healthy leaf development."
        )

    if not known_labels:
        add_unique(
            recommendations,
            "Submit the leaf classifications for the assessed canopies so leaf-specific strengths and recommendations can be generated."
        )

    # -------------------------
    # SOIL TYPE / TEXTURE
    # -------------------------
    soil_type = normalize_text(soil.get("soilType"))
    texture_and_ribbon = normalize_text(
        f"{soil.get('texture') or ''} {soil.get('soilTexture') or ''} "
        f"{soil.get('ribbon') or ''} {soil.get('ribbonResult') or ''}"
    )
    no_ribbon = (
        "no ribbon" in texture_and_ribbon
        or "ribbon not formed" in texture_and_ribbon
        or "no ribbon formed" in texture_and_ribbon
    )
    sandy_soil = soil_type == "sand" or no_ribbon

    if soil_type == "loam":
        add_unique(
            strengths,
            "Recorded soil type is loam, which can offer a useful balance of drainage and water retention when well managed."
        )
    elif soil_type in ("sandy loam", "silt loam"):
        add_unique(
            strengths,
            f"Recorded soil type is {soil_type}; monitor moisture and drainage to maintain suitable growing conditions."
        )
    elif sandy_soil:
        add_unique(
            recommendations,
            "Add suitable organic matter and monitor root-zone moisture to help improve water and nutrient retention."
        )
        add_unique(
            risks,
            "Possible outcome: Very sandy soil or a no-ribbon texture result may indicate limited water and nutrient retention; confirm the texture before major soil amendments."
        )
    elif soil_type in ("clay", "clay loam"):
        add_unique(
            recommendations,
            "Check drainage and soil compaction. Add suitable organic matter where appropriate, and avoid working the soil when it is excessively wet."
        )
        add_unique(
            risks,
            "Possible outcome: Poorly drained or compacted clay-rich soil may limit root aeration and increase waterlogging risk."
        )
    elif soil_type == "silt":
        add_unique(
            recommendations,
            "Monitor drainage and avoid excessive watering because silty soil can compact or crust under some conditions."
        )
    elif soil_type not in SOIL_TYPE_BASE_SCORES:
        add_unique(
            recommendations,
            "Confirm the soil texture classification before applying texture-specific amendments."
        )

    # Organic matter and drainage are considered when supplied by the app.
    organic_matter = soil.get("organicMatter")
    if organic_matter is not None and str(organic_matter).strip():
        om_text = normalize_text(organic_matter)
        if om_text in ("low", "poor", "very low"):
            add_unique(
                recommendations,
                "Consider adding suitable mature compost or other locally recommended organic matter, based on the soil's needs."
            )
            add_unique(
                risks,
                "Possible outcome: Low organic matter can reduce soil structure and water/nutrient retention."
            )
        elif om_text in ("high", "good", "adequate", "normal"):
            add_unique(
                strengths,
                "Recorded organic-matter status is favorable; maintain it with suitable soil management."
            )

    drainage = soil.get("drainage")
    if drainage is not None and str(drainage).strip():
        drainage_text = normalize_text(drainage)
        if any(term in drainage_text for term in ("poor", "slow", "waterlogged")):
            add_unique(
                recommendations,
                "Improve site drainage where feasible and avoid repeated overwatering."
            )
            add_unique(
                risks,
                "Possible outcome: Poor drainage may cause root-zone oxygen shortage and increase root problems."
            )
        elif any(term in drainage_text for term in ("good", "well drained", "well-drained", "moderate")):
            add_unique(
                strengths,
                "Recorded drainage status is favorable for preventing prolonged waterlogging."
            )

    # -------------------------
    # SOIL pH
    # -------------------------
    ph = float(soil["ph"])
    if 6.0 <= ph <= 7.0:
        add_unique(
            strengths,
            "Measured soil pH is within the 6.0–7.0 preferred range used by this assessment."
        )
    elif ph < 6.0:
        add_unique(
            recommendations,
            "Conduct a soil test and determine an appropriate amendment for acidic soil before applying lime or other pH-changing materials."
        )
        add_unique(
            risks,
            "Possible outcome: Low soil pH may reduce the availability of some nutrients or increase the availability of others to undesirable levels."
        )
    else:
        add_unique(
            recommendations,
            "Conduct a soil test and determine a suitable method for managing alkaline soil before applying amendments."
        )
        add_unique(
            risks,
            "Possible outcome: High soil pH may limit the availability of certain nutrients."
        )

    # -------------------------
    # TEMPERATURE
    # -------------------------
    temperature = float(climate["temperature"])
    if 23.0 <= temperature <= 30.0:
        add_unique(
            strengths,
            "Temperature is within the preferred 23–30°C range used by this assessment."
        )
    elif temperature < 20.0:
        add_unique(
            recommendations,
            "Monitor the plant during cold periods and provide suitable protection from prolonged low temperatures where feasible."
        )
        add_unique(
            risks,
            "Possible outcome: Prolonged low temperatures may slow growth or cause stress."
        )
    elif temperature > 40.0:
        add_unique(
            recommendations,
            "Prioritize heat management, check root-zone moisture, and consider suitable partial shade where appropriate."
        )
        add_unique(
            risks,
            "Possible outcome: Extreme heat may increase water stress and damage sensitive plant tissue."
        )
    elif temperature > 35.0:
        add_unique(
            recommendations,
            "Monitor soil moisture during hot periods and consider appropriate partial shade if the plant shows heat stress."
        )
        add_unique(
            risks,
            "Possible outcome: High temperatures may increase the plant's water demand."
        )
    else:
        add_unique(
            recommendations,
            "Monitor the plant for signs of heat or cold stress because the measured temperature is outside the preferred range."
        )

    # -------------------------
    # HUMIDITY
    # -------------------------
    humidity = float(climate["humidity"])
    if 75.0 <= humidity <= 85.0:
        add_unique(
            strengths,
            "Humidity is within the preferred 75–85% range used by this assessment."
        )
    elif humidity > 85.0:
        add_unique(
            recommendations,
            "Maintain adequate airflow around the canopy and avoid unnecessary leaf wetness."
        )
        add_unique(
            risks,
            "Possible outcome: Persistently high humidity may favor some fungal diseases, depending on other conditions."
        )
    elif humidity < 65.0:
        add_unique(
            recommendations,
            "Monitor soil moisture during low-humidity periods and irrigate according to actual root-zone moisture needs."
        )
        add_unique(
            risks,
            "Possible outcome: Low humidity may increase moisture stress when combined with heat or dry soil."
        )
    else:
        add_unique(
            recommendations,
            "Monitor canopy condition and soil moisture because humidity is outside the preferred assessment range."
        )

    # -------------------------
    # RAINFALL
    # -------------------------
    rainfall = float(climate["rainfall"])
    rainfall_period = normalize_text(
        climate.get("rainfallPeriod") or climate.get("rainfallUnit") or ""
    )
    rainfall_is_annual = rainfall_period in (
        "annual", "yearly", "per year", "mm year", "mm/year", "mm per year"
    )

    if rainfall_is_annual:
        if 1500.0 <= rainfall <= 2500.0:
            add_unique(
                strengths,
                "Recorded annual rainfall is within the preferred 1,500–2,500 mm/year range used by this assessment."
            )
        elif rainfall < 1000.0:
            add_unique(
                recommendations,
                "Check actual soil moisture and plan supplemental irrigation only when the root zone needs water."
            )
            add_unique(
                risks,
                "Possible outcome: Low annual rainfall may increase water-stress risk when irrigation or stored soil moisture is insufficient."
            )
        elif rainfall > 3000.0:
            add_unique(
                recommendations,
                "Check site drainage and monitor for prolonged waterlogging after heavy rainfall."
            )
            add_unique(
                risks,
                "Possible outcome: High annual rainfall may increase waterlogging or disease risk where drainage is poor."
            )
        else:
            add_unique(
                recommendations,
                "Monitor soil moisture and drainage because recorded annual rainfall is outside the preferred range."
            )
    else:
        add_unique(
            recommendations,
            "The rainfall input is marked as a short-term measurement, not annual rainfall. Do not compare it directly with the 1,500–2,500 mm/year suitability range; use annual or climatological rainfall data for that comparison."
        )

    # -------------------------
    # SEVERE COMBINATION RULES
    # -------------------------
    extreme_temperature = temperature < 20.0 or temperature > 40.0
    extreme_ph = ph < 5.5 or ph > 7.5

    if extreme_temperature and extreme_ph and sandy_soil:
        add_unique(
            risks,
            "HIGH-PRIORITY COMBINATION: Extreme temperature, out-of-range soil pH, and very sandy/no-ribbon soil were recorded together. Possible outcome: The combined conditions may increase plant stress, especially if water or nutrient availability is inadequate."
        )
        add_unique(
            recommendations,
            "Prioritize checking root-zone moisture and obtaining a soil test. Address the most severe site limitations before relying on routine maintenance alone."
        )

    if extreme_temperature and ph < 5.5:
        add_unique(
            recommendations,
            "Because extreme temperature and strongly acidic soil occur together, monitor for stress and obtain soil-test guidance before changing pH."
        )

    if extreme_temperature and ph > 7.5:
        add_unique(
            recommendations,
            "Because extreme temperature and alkaline soil occur together, monitor plant stress and obtain soil-test guidance before applying amendments."
        )

    if sandy_soil and rainfall_is_annual and rainfall < 1000.0:
        add_unique(
            recommendations,
            "Because sandy/no-ribbon soil and low annual rainfall occur together, use mulch or suitable organic matter where appropriate and check soil moisture frequently."
        )

    if not recommendations:
        add_unique(
            recommendations,
            "Continue routine monitoring of leaf condition, soil moisture, drainage, and local weather to maintain suitable growing conditions."
        )

    return {
        "strengths": strengths,
        "recommendations": recommendations,
        "risks": risks
    }


# =========================================================
# SOIL + CLIMATE ASSESSMENT ROUTE
# =========================================================

@app.route('/analyze-soil-climate', methods=['POST'])
def analyze_soil_climate():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "A JSON request body is required."
        }), 400

    required_fields = ["soilType", "ph", "temperature", "humidity", "rainfall"]
    missing = [
        field for field in required_fields
        if data.get(field) is None or data.get(field) == ""
    ]
    if missing:
        return jsonify({
            "status": "error",
            "message": "Missing required assessment inputs.",
            "missingFields": missing
        }), 400

    try:
        soil_data = {
            "soilType": str(data.get("soilType", "")).strip(),
            "ph": float(data["ph"]),
            "texture": data.get("texture", data.get("soilTexture", "")),
            "soilTexture": data.get("soilTexture", data.get("texture", "")),
            "ribbon": data.get("ribbon", data.get("ribbonResult", "")),
            "ribbonResult": data.get("ribbonResult", data.get("ribbon", "")),
            "organicMatter": data.get("organicMatter"),
            "drainage": data.get("drainage")
        }
        climate_data = {
            "temperature": float(data["temperature"]),
            "humidity": float(data["humidity"]),
            "rainfall": float(data["rainfall"]),
            "elevation": (
                float(data["elevation"])
                if data.get("elevation") not in (None, "") else None
            ),
            "rainfallPeriod": data.get("rainfallPeriod", data.get("rainfallUnit", "unknown")),
            "rainfallUnit": data.get("rainfallUnit", data.get("rainfallPeriod", "unknown"))
        }
    except (TypeError, ValueError) as error:
        return jsonify({
            "status": "error",
            "message": f"Invalid assessment input: {error}"
        }), 400

    if not 0.0 <= soil_data["ph"] <= 14.0:
        return jsonify({
            "status": "error",
            "message": "Soil pH must be between 0 and 14."
        }), 400
    if not 0.0 <= climate_data["humidity"] <= 100.0:
        return jsonify({
            "status": "error",
            "message": "Humidity must be between 0 and 100 percent."
        }), 400
    if climate_data["rainfall"] < 0:
        return jsonify({
            "status": "error",
            "message": "Rainfall cannot be negative."
        }), 400

    leaf_assessments = (
        data.get("leafAssessments")
        or data.get("assessments")
        or data.get("canopyAssessments")
    )

    # When all canopy labels are available, score each known class and average
    # the canopy scores. This does not allow healthy leaves to hide another
    # canopy's condition in the recommendations.
    aggregated_leaf_score = aggregate_leaf_score(leaf_assessments) if leaf_assessments else None

    if aggregated_leaf_score is not None:
        leaf_fraction = aggregated_leaf_score
    else:
        raw_leaf_score = data.get("leafScoreNormalized")
        if raw_leaf_score is None:
            raw_leaf_score = data.get("leafScore")
        if raw_leaf_score is None:
            raw_leaf_score = aggregate_leaf_score(data.get("leafLabel", ""))
        if raw_leaf_score is None:
            return jsonify({
                "status": "error",
                "message": "Provide leafScore, leafScoreNormalized, leafLabel, or leafAssessments."
            }), 400
        leaf_fraction = normalize_leaf_score(raw_leaf_score)

    score, leaf_score_pct, soil_score_pct, climate_score_pct = compute_score(
        leaf_fraction,
        soil_data,
        climate_data
    )

    leaf_input_for_recommendations = (
        leaf_assessments if leaf_assessments else data.get("leafLabel", "")
    )
    guide = generate_recommendations(
        leaf_input_for_recommendations,
        soil_data,
        climate_data
    )

    score_notes = [
        "Scores are returned on a 0-100 percentage scale.",
        "Leaf score is the average of recognized canopy class scores when canopy assessments are supplied.",
        "Annual-rainfall suitability scoring is only used when rainfallPeriod/rainfallUnit explicitly indicates annual rainfall in mm/year; short-term or unlabelled rainfall is not compared with annual thresholds.",
        "If rainfall is not labelled as annual, its factor is omitted and the other available climate weights are renormalized.",
        "Elevation is received but is not yet included in the climate score because no validated elevation scoring range is configured."
    ]

    return jsonify({
        "status": "ok",
        "leafScore": leaf_score_pct,
        "leafScoreNormalized": round(leaf_score_pct / 100.0, 4),
        "soilScore": soil_score_pct,
        "soilScoreNormalized": round(soil_score_pct / 100.0, 4),
        "climateScore": climate_score_pct,
        "climateScoreNormalized": round(climate_score_pct / 100.0, 4),
        "score": score,
        "scoreNormalized": round(score / 100.0, 4),
        "decision": rule_based(score),
        "strengths": guide["strengths"],
        "recommendations": guide["recommendations"],
        "risks": guide["risks"],
        "scoreNotes": score_notes
    })


# =========================================================
# SINGLE-IMAGE LEAF ANALYSIS ROUTE
# =========================================================

@app.route('/analyze', methods=['POST'])
def analyze():
    if 'file' not in request.files:
        return jsonify({
            "status": "error",
            "message": "Image required"
        }), 400

    file = request.files["file"]
    if not file.filename:
        return jsonify({
            "status": "error",
            "message": "No image selected"
        }), 400

    filename = f"{uuid.uuid4()}.jpg"
    path = os.path.join(UPLOAD_FOLDER, filename)

    try:
        file.save(path)

        if not validate_image(path):
            return jsonify({
                "status": "retake",
                "step": "leaf",
                "message": "Only Citrus Hystrix plant images are allowed."
            }), 400

        img = cv2.imread(path)
        if img is None:
            return jsonify({
                "status": "error",
                "message": "Unable to read uploaded image. Please try again."
            }), 400

        print("Image shape:", img.shape)
        print("Image dtype:", img.dtype)
        print("Min pixel:", img.min())
        print("Max pixel:", img.max())

        canopy = request.form.get("canopy", "").strip().lower()
        print("========== CANOPY ==========")
        print(canopy)
        print("============================")

        models = {
            "upper": (upper_model, upper_middle_classes),
            "middle": (upper_model, upper_middle_classes),
            "lower": (lower_model, lower_classes)
        }
        selected = models.get(canopy)
        if selected is None:
            return jsonify({
                "status": "error",
                "message": "Invalid canopy position. Use upper, middle, or lower."
            }), 400

        model, class_names = selected
        cnn_result = cnn_detect_leaf(path, model, class_names)

        print("========== CNN RESULT ==========")
        print(cnn_result)
        print("================================")

        normalized_leaf_score = leaf_score_for_label(cnn_result["label"])
        percentage_leaf_score = round(normalized_leaf_score * 100.0, 2)

        return jsonify({
            "status": "ok",
            "canopy": canopy,
            # Public-facing scores are now percentages instead of 0.5/1.0.
            "leafScore": percentage_leaf_score,
            # Backward-compatible 0-1 value for calculations that need it.
            "leafScoreNormalized": round(normalized_leaf_score, 4),
            "leafLabel": cnn_result["label"],
            "leaf": cnn_result,
            "recommendation": "Leaf analyzed successfully."
        })

    except Exception as error:
        app.logger.exception("Leaf analysis failed")
        return jsonify({
            "status": "error",
            "message": "Leaf analysis failed. Please try again."
        }), 500

    finally:
        if os.path.exists(path):
            try:
                os.remove(path)
            except OSError:
                app.logger.warning("Could not remove temporary image: %s", path)


# =========================================================
# PROFILE ROUTE
# =========================================================

@app.route('/profile', methods=['POST'])
def create_profile():
    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    gender = str(data.get("gender", "")).strip()
    age = data.get("age")
    occupation = str(data.get("occupation", "")).strip()
    purpose = str(data.get("purpose", "")).strip()

    if not name:
        return jsonify({"status": "error", "message": "Name is required."}), 400
    if not gender:
        return jsonify({"status": "error", "message": "Gender is required."}), 400
    if age is None or str(age).strip() == "":
        return jsonify({"status": "error", "message": "Age is required."}), 400
    if not occupation:
        return jsonify({"status": "error", "message": "Occupation is required."}), 400
    if not purpose:
        return jsonify({"status": "error", "message": "Purpose is required."}), 400

    return jsonify({
        "status": "ok",
        "message": "Profile created successfully.",
        "profile": {
            "name": name,
            "gender": gender,
            "age": str(age),
            "occupation": occupation,
            "purpose": purpose
        }
    })


# =========================================================
# TREE VIDEO VALIDATION ROUTE
# =========================================================

@app.route('/validate-tree-video', methods=['POST'])
def validate_tree_video():
    if 'video' not in request.files:
        return jsonify({
            "status": "error",
            "verified": False,
            "message": "Video file is required. Use field name 'video'."
        }), 400

    video_file = request.files['video']
    if not video_file.filename:
        return jsonify({
            "status": "error",
            "verified": False,
            "message": "No video selected."
        }), 400

    filename = f"{uuid.uuid4()}.mp4"
    video_path = os.path.join(UPLOAD_FOLDER, filename)

    try:
        video_file.save(video_path)
        print("\n========================================")
        print("TREE VIDEO VALIDATION STARTED")
        print("========================================")
        print("Video:", filename)

        result = verify_tree_video(video_path)

        print("========================================")
        print("TREE VIDEO VALIDATION FINISHED")
        print("========================================")

        if result["verified"]:
            return jsonify({
                "status": "verified",
                "verified": True,
                "message": "Tree video successfully verified.",
                "duration_seconds": result["duration_seconds"],
                "frames_analyzed": result["frames_analyzed"],
                "frames_with_leaves": result["frames_with_leaves"],
                "frame_detection_ratio": result["frame_detection_ratio"],
                "total_leaf_detections": result["total_leaf_detections"],
                "average_confidence": result["average_confidence"]
            })

        return jsonify({
            "status": "not_verified",
            "verified": False,
            "message": "Tree video could not be verified. Please record the tree again.",
            "reason": result["reason"],
            "duration_seconds": result["duration_seconds"],
            "frames_analyzed": result["frames_analyzed"],
            "frames_with_leaves": result["frames_with_leaves"],
            "frame_detection_ratio": result["frame_detection_ratio"],
            "total_leaf_detections": result.get("total_leaf_detections", 0),
            "average_confidence": result["average_confidence"]
        })

    except Exception:
        app.logger.exception("Tree video validation failed")
        return jsonify({
            "status": "error",
            "verified": False,
            "message": "Tree video validation failed."
        }), 500

    finally:
        if os.path.exists(video_path):
            try:
                os.remove(video_path)
                print("Temporary video deleted:", video_path)
            except OSError:
                app.logger.warning("Could not remove temporary video: %s", video_path)


# =========================================================
# START SERVER
# =========================================================

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
