import tensorflow as tf
import os

model_path = "/app/Model/validator_model.keras"

print("Loading:", model_path)
model = tf.keras.models.load_model(model_path)

print("MODEL LOADED")
print("Parameters:", model.count_params())
