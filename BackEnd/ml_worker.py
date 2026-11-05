import sys
import json
import numpy as np
import tensorflow as tf


def main():
    if len(sys.argv) != 4:
        print("Usage: ml_worker.py <image> <model> <classes>", file=sys.stderr)
        sys.exit(1)

    image_path = sys.argv[1]
    model_path = sys.argv[2]
    classes_path = sys.argv[3]

    with open(classes_path, "r", encoding="utf-8") as f:
        class_data = json.load(f)

    if isinstance(class_data, dict):
        class_names = list(class_data.keys())
    else:
        class_names = list(class_data)

    model = tf.keras.models.load_model(model_path)

    img = tf.keras.preprocessing.image.load_img(
        image_path,
        target_size=(224, 224)
    )

    img_array = tf.keras.preprocessing.image.img_to_array(img)
    img_array = img_array / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    prediction = model.predict(img_array, verbose=0)

    confidence = float(np.max(prediction))
    label = class_names[int(np.argmax(prediction))]

    result = {
        "label": label,
        "confidence": round(confidence, 2)
    }

    print(json.dumps(result))


if __name__ == "__main__":
    main()
