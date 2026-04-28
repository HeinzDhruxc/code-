import numpy as np
from PIL import Image
import io
import tensorflow as tf

model = tf.keras.models.load_model("model/leaf_model.h5")

class_names = ["healthy", "diseased"]

def preprocess(image_bytes):
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize((224, 224))
    img = np.array(img) / 255.0
    img = np.expand_dims(img, axis=0)
    return img

def analyze_leaf(image_bytes):
    img = preprocess(image_bytes)

    prediction = model.predict(img)[0]
    
    confidence = float(np.max(prediction))
    class_index = int(np.argmax(prediction))

    status = class_names[class_index]

    return {
        "status": status,
        "confidence": round(confidence, 2),
        "disease": "leaf_blight" if status == "diseased" else None
    }