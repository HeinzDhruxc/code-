import tensorflow as tf
from pathlib import Path

MODEL_DIR = Path("BackEnd/Model")

models = [
    "validator_model.tflite",
    "upper_middle_model.tflite",
    "lower_model.tflite",
]

for filename in models:
    path = MODEL_DIR / filename

    print("\n" + "=" * 70)
    print(filename)
    print("=" * 70)

    interpreter = tf.lite.Interpreter(model_path=str(path))
    interpreter.allocate_tensors()

    inputs = interpreter.get_input_details()
    outputs = interpreter.get_output_details()

    print("\nINPUT:")
    for item in inputs:
        print(" index:", item["index"])
        print(" shape:", item["shape"])
        print(" dtype:", item["dtype"])
        print(" quantization:", item["quantization"])

    print("\nOUTPUT:")
    for item in outputs:
        print(" index:", item["index"])
        print(" shape:", item["shape"])
        print(" dtype:", item["dtype"])
        print(" quantization:", item["quantization"])
