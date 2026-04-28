from flask import Flask, request, jsonify
import base64
import os
import random

app = Flask(__name__)

UPLOAD_FOLDER = "Uploads/temp_images"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# =========================
# STEP 1: CNN (Leaf Detection)
# =========================
def cnn_detect_leaf(image_data):
    """
    Replace this with real model (TensorFlow / PyTorch)
    For demo: simulate citrus hystrix detection
    """

    # Simulated output
    possible = [
        {"label": "citrus_hystrix", "confidence": 0.85},
        {"label": "mango_leaf", "confidence": 0.60},
        {"label": "unknown", "confidence": 0.40}
    ]

    return random.choice(possible)


# =========================
# STEP 2: THRESHOLD + VALIDATION
# =========================
def validate_leaf(cnn_result):
    if cnn_result["label"] != "citrus_hystrix":
        return False, "Invalid leaf detected. Please capture a Citrus hystrix leaf."

    if cnn_result["confidence"] < 0.75:
        return False, "Low confidence image. Please retake more clearly."

    return True, "Valid citrus leaf"


# =========================
# STEP 3: SOIL VALIDATION (Ribbon Test Required)
# =========================

def detect_soil_ribbon(image_data):
    """
    Replace with real model later.
    For now: simulate ribbon test detection
    """

    possible = [
        {"type": "loam", "confidence": 0.85},
        {"type": "clay", "confidence": 0.80},
        {"type": "invalid", "confidence": 0.40}
    ]

    import random
    return random.choice(possible) 

def validate_soil(data):
    soil_type = data.get("soilType")
    ph = data.get("ph")
    organic = data.get("organicMatter")
    drainage = data.get("drainage")

    if not soil_type:
        return False, "Soil type is required (Ribbon test)."

    if ph is None or organic is None or drainage is None:
        return False, "Complete soil inputs required."

    return True, "Soil valid"

def validate_soil_scan(result):
    if result["type"] == "invalid":
        return False, "Soil scan failed. Perform ribbon test properly."

    if result["confidence"] < 0.7:
        return False, "Low confidence soil detection. Please rescan."

    return True, "Soil scan valid"

# =========================
# STEP 4: CLIMATE VALIDATION
# =========================
def validate_climate(data):
    required = ["temperature", "humidity", "rainfall", "elevation"]

    for field in required:
        if data.get(field) is None:
            return False, f"{field} is required."

    return True, "Climate valid"


# =========================
# STEP 5: WEIGHTED SCORING
# =========================
def compute_score(cnn_conf, soil, climate):
    """
    Weighted scoring:
    CNN = 50%
    Soil = 25%
    Climate = 25%
    """

    soil_score = (soil["ph"] / 10 + soil["organicMatter"] / 10 + soil["drainage"] / 10) / 3
    climate_score = (climate["temperature"] / 40 + climate["humidity"] / 100) / 2

    final_score = (cnn_conf * 0.5) + (soil_score * 0.25) + (climate_score * 0.25)

    return round(final_score, 2)


# =========================
# STEP 6: RULE-BASED DECISION
# =========================
def rule_based(score):
    if score >= 0.8:
        return "High Suitability – Optimal for Citrus Hystrix"
    elif score >= 0.6:
        return "Moderate Suitability – Monitor Conditions"
    else:
        return "Low Suitability – Not Recommended"


# =========================
# MAIN API
# =========================
@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.json

    # =========================
    # IMAGE HANDLING
    # =========================
    image_base64 = data.get("image")

    if not image_base64:
        return jsonify({
            "status": "error",
            "message": "Leaf image is required."
        })

    try:
        image_bytes = base64.b64decode(image_base64)
        path = os.path.join(UPLOAD_FOLDER, "leaf.jpg")
        with open(path, "wb") as f:
            f.write(image_bytes)
    except:
        return jsonify({
            "status": "error",
            "message": "Invalid image format."
        })

    # =========================
    # STEP 1: CNN
    # =========================
    cnn_result = cnn_detect_leaf(image_base64)

    # =========================
    # STEP 2: LEAF VALIDATION
    # =========================
    valid_leaf, msg = validate_leaf(cnn_result)
    if not valid_leaf:
        return jsonify({
            "status": "retake",
            "step": "leaf",
            "message": msg
        })

    # =========================
    # STEP 3: SOIL VALIDATION
    # =========================
    
    valid_soil, msg = validate_soil(data)
    if not valid_soil:
        return jsonify({
            "status": "error",
            "step": "soil",
            "message": msg
        })

    # =========================
    # STEP 4: CLIMATE VALIDATION
    # =========================
    valid_climate, msg = validate_climate(data)
    if not valid_climate:
        return jsonify({
            "status": "error",
            "step": "climate",
            "message": msg
        })

    # =========================
    # STEP 5: SCORING
    # =========================
    soil_data = {
        "ph": float(data["ph"]),
        "organicMatter": float(data["organicMatter"]),
        "drainage": float(data["drainage"])
    }

    climate_data = {
        "temperature": float(data["temperature"]),
        "humidity": float(data["humidity"]),
        "rainfall": float(data["rainfall"]),
        "elevation": float(data["elevation"])
    }

    score = compute_score(cnn_result["confidence"], soil_data, climate_data)

    # =========================
    # STEP 6: DECISION
    # =========================
    decision = rule_based(score)

    # =========================
    # FINAL RESPONSE
    # =========================
    return jsonify({
        "status": "ok",
        "cnn": cnn_result,
        "score": score,
        "decision": decision
    })


if __name__ == '__main__':
    app.run(host="0.0.0.0", port=5000, debug=True)