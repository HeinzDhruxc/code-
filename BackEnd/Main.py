from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import uuid
import cv2
import numpy as np
import tensorflow as tf

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return "Backend is running!"

@app.route('/analyze-soil-climate', methods=['POST'])
def analyze_soil_climate():

    data = request.json

    soil_data = {
        "ph": float(data.get("ph", 0)),
        "organicMatter": float(data.get("organicMatter", 0)),
        "drainage": float(data.get("drainage", 0))
    }

    climate_data = {
        "temperature": float(data.get("temperature", 0)),
        "humidity": float(data.get("humidity", 0)),
        "rainfall": float(data.get("rainfall", 0)),
        "elevation": float(data.get("elevation", 0))
    }

    leaf_confidence = 0.0

    score = compute_score(
        leaf_confidence,
        soil_data,
        climate_data
    )

    decision = rule_based(score)

    return jsonify({
        "status": "ok",
        "leafScore": 0,
        "score": score,
        "decision": decision
    })
# =========================             ^
# this is only a temporary -------------|
# =========================


UPLOAD_FOLDER = "Uploads/temp_images"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Load the pre-trained model
MODEL_PATH = os.path.join("Model", "leaf_model.h5")
model = tf.keras.models.load_model(MODEL_PATH)

# =========================
# CNN (Green Detection)
# =========================
class_names = ["citrus_hystrix", "invalid"]

def cnn_detect_leaf(path):

    img = tf.keras.preprocessing.image.load_img(
        path,
        target_size=(224,224)
    )

    img_array = tf.keras.preprocessing.image.img_to_array(img)
    img_array = img_array / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    prediction = model.predict(img_array)

    confidence = np.max(prediction)
    label = class_names[np.argmax(prediction)]

    return {
        "label": label,
        "confidence": round(float(confidence), 2)
    }
# =========================
# BLUR DETECTION
# =========================
def is_blurry(path):
    img = cv2.imread(path, 0)
    variance = cv2.Laplacian(img, cv2.CV_64F).var()
    return variance < 100

# =========================
# VALIDATION
# =========================
def validate_leaf(cnn_result, path):

    valid = (
        not is_blurry(path)
        and cnn_result["label"] == "citrus_hystrix"
        and cnn_result["confidence"] >= 0.75
    )

    if not valid:
        return False, (
            "Incorrect image detected. "
            "Please capture a clear, Citrus hystrix leaf and try again."
        )

    return True, "Valid leaf"

# =========================
# SOIL VALIDATION
# =========================
def validate_soil(data):
    if not data.get("soilType"):
        return False, "Soil type required"

    if not data.get("ph") or not data.get("organicMatter") or not data.get("drainage"):
        return False, "Complete soil inputs required"

    return True, "OK"

# =========================
# CLIMATE VALIDATION
# =========================
def validate_climate(data):
    required = ["temperature", "humidity", "rainfall", "elevation"]

    for field in required:
        if data.get(field) is None:
            return False, f"{field} required"

    return True, "OK"

# =========================
# SCORING
# =========================
def compute_score(cnn_conf, soil, climate):

    soil_score = (soil["ph"]/10 + soil["organicMatter"]/10 + soil["drainage"]/10)/3
    climate_score = (climate["temperature"]/40 + climate["humidity"]/100)/2

    return round((cnn_conf*0.5) + (soil_score*0.25) + (climate_score*0.25), 2)

# =========================
# DECISION
# =========================
def rule_based(score):
    if score >= 0.8:
        return "High Suitability"
    elif score >= 0.6:
        return "Moderate Suitability"
    return "Low Suitability"

# =========================
# MAIN API
# =========================
@app.route('/analyze', methods=['POST'])
def analyze():

    if 'file' not in request.files:
        return jsonify({"status": "error", "message": "Image required"})

    file = request.files['file']

    filename = f"{uuid.uuid4()}.jpg"
    path = os.path.join(UPLOAD_FOLDER, filename)
    file.save(path)

    data = request.form

    # STEP 1: CNN
    cnn_result = cnn_detect_leaf(path)

    # STEP 2: VALIDATE LEAF
    valid_leaf, msg = validate_leaf(cnn_result, path)
    if not valid_leaf:
        return jsonify({
            "status": "retake",
            "step": "leaf",
            "message": msg
        })

    # STEP 3: SOIL
    valid_soil, msg = validate_soil(data)
    if not valid_soil:
        return jsonify({"status": "error", "step": "soil", "message": msg})

    # STEP 4: CLIMATE
    valid_climate, msg = validate_climate(data)
    if not valid_climate:
        return jsonify({"status": "error", "step": "climate", "message": msg})

    # STEP 5: SCORE
    soil_data = {
        "ph": float(data.get("ph", 0)),
        "organicMatter": float(data.get("organicMatter", 0)),
        "drainage": float(data.get("drainage", 0))
    }

    climate_data = {
        "temperature": float(data.get("temperature", 0)),
        "humidity": float(data.get("humidity", 0)),
        "rainfall": float(data.get("rainfall", 0)),
        "elevation": float(data.get("elevation", 0))
    }

    score = compute_score(cnn_result["confidence"], soil_data, climate_data)
    decision = rule_based(score)

    return jsonify({
    "status":"ok",
    "leaf":cnn_result,
    "recommendation":"Healthy Citrus hystrix leaf detected.",
})

if __name__ == '__main__':
    app.run(host="0.0.0.0", port=5000, debug=True)

     