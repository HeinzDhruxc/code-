import tensorflow as tf

for name in ["lower", "upper_middle", "validator"]:
    model = tf.keras.models.load_model(f"Model/{name}_model.keras")
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    tflite_model = converter.convert()
    with open(f"Model/{name}_model.tflite", "wb") as f:
        f.write(tflite_model)
    print("Done:", name)