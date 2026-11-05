import os
import tensorflow as tf
import json
import numpy as np

from sklearn.utils.class_weight import compute_class_weight
from sklearn.metrics import confusion_matrix, classification_report

import matplotlib.pyplot as plt

os.makedirs("Model", exist_ok=True)

# ======================
# DATASET
# ======================

ImageDataGenerator = tf.keras.preprocessing.image.ImageDataGenerator

train_gen = ImageDataGenerator(
    rescale=1./255,
    validation_split=0.2,

    rotation_range=15,
    zoom_range=0.15,
    width_shift_range=0.10,
    height_shift_range=0.10,
    shear_range=0.10,
    brightness_range=[0.9, 1.1],
    horizontal_flip=True,
    fill_mode="nearest"
)

val_gen = ImageDataGenerator(
    rescale=1./255,
    validation_split=0.2
)

train_data = train_gen.flow_from_directory(
    "ValidationDataSet",
    target_size=(224, 224),
    batch_size=32,
    class_mode="categorical",
    subset="training",
    seed=42
)

val_data = val_gen.flow_from_directory(
    "ValidationDataSet",
    target_size=(224, 224),
    batch_size=32,
    class_mode="categorical",
    subset="validation",
    shuffle=False,
    seed=42
)

# ======================
# SAVE CLASS LABELS
# ======================

with open("Model/validator_classes.json", "w") as f:
    json.dump(train_data.class_indices, f, indent=4)

print("\nDetected Classes:")
print(train_data.class_indices)

# ======================
# CLASS WEIGHTS
# ======================

classes = np.unique(train_data.classes)

class_weights_array = compute_class_weight(
    class_weight="balanced",
    classes=classes,
    y=train_data.classes
)

class_weights = dict(
    zip(classes, class_weights_array)
)

print("\nClass Weights:")
print(class_weights)

# ======================
# CNN MODEL
# ======================

model = tf.keras.models.Sequential([
    tf.keras.layers.Input(shape=(224, 224, 3)),

    tf.keras.layers.Conv2D(
        32, (3, 3),
        activation="relu"
    ),
    tf.keras.layers.MaxPooling2D(2, 2),

    tf.keras.layers.Conv2D(
        64, (3, 3),
        activation="relu"
    ),
    tf.keras.layers.MaxPooling2D(2, 2),

    tf.keras.layers.Conv2D(
        128, (3, 3),
        activation="relu"
    ),
    tf.keras.layers.MaxPooling2D(2, 2),

    tf.keras.layers.Flatten(),

    tf.keras.layers.Dense(
        128,
        activation="relu"
    ),

    tf.keras.layers.Dropout(0.5),

    tf.keras.layers.Dense(
        train_data.num_classes,
        activation="softmax"
    )
])

# ======================
# COMPILE
# ======================

model.compile(
    optimizer=tf.keras.optimizers.Adam(
        learning_rate=0.001
    ),

    loss=tf.keras.losses.CategoricalCrossentropy(
        label_smoothing=0.1
    ),

    metrics=["accuracy"]
)

# ======================
# CALLBACKS
# ======================

early_stop = tf.keras.callbacks.EarlyStopping(
    monitor="val_accuracy",
    patience=4,
    mode="max",
    restore_best_weights=True
)

reduce_lr = tf.keras.callbacks.ReduceLROnPlateau(
    monitor="val_loss",
    factor=0.2,
    patience=2,
    min_lr=1e-6,
    verbose=1
)

checkpoint = tf.keras.callbacks.ModelCheckpoint(
    "Model/validator_model.keras",
    monitor="val_accuracy",
    save_best_only=True,
    mode="max",
    verbose=1
)

# ======================
# TRAIN
# ======================

history = model.fit(
    train_data,

    validation_data=val_data,

    epochs=20,

    class_weight=class_weights,

    callbacks=[
        early_stop,
        reduce_lr,
        checkpoint
    ]
)

# ======================
# LOAD BEST MODEL
# ======================

model = tf.keras.models.load_model(
    "Model/validator_model.keras"
)

print("\nTraining Complete!")

print(
    "Best Validation Accuracy:",
    max(history.history["val_accuracy"])
)

# ======================
# EVALUATE
# ======================

loss, accuracy = model.evaluate(val_data)

print(
    f"Validation Accuracy: {accuracy * 100:.2f}%"
)

# ======================
# PREDICTIONS
# ======================

val_data.reset()

predictions = model.predict(val_data)

predicted_classes = np.argmax(
    predictions,
    axis=1
)

true_classes = val_data.classes

class_names = list(
    val_data.class_indices.keys()
)

# ======================
# CONFUSION MATRIX
# ======================

cm = confusion_matrix(
    true_classes,
    predicted_classes
)

print("\nConfusion Matrix:")
print(cm)

# ======================
# CLASSIFICATION REPORT
# ======================

print("\nClassification Report:")

print(
    classification_report(
        true_classes,
        predicted_classes,
        target_names=class_names
    )
)

# ======================
# PLOT CONFUSION MATRIX
# ======================

plt.figure(figsize=(6, 6))

plt.imshow(
    cm,
    cmap="Blues"
)

plt.title(
    "Validator Confusion Matrix"
)

plt.colorbar()

plt.xticks(
    np.arange(len(class_names)),
    class_names,
    rotation=45
)

plt.yticks(
    np.arange(len(class_names)),
    class_names
)

plt.xlabel("Predicted")
plt.ylabel("Actual")

for i in range(len(class_names)):
    for j in range(len(class_names)):

        plt.text(
            j,
            i,
            str(cm[i, j]),
            ha="center",
            va="center",
            color="black"
        )

plt.tight_layout()

plt.savefig(
    "Model/validator_confusion_matrix.png"
)

plt.show()

# ======================
# ACCURACY GRAPH
# ======================

plt.figure(figsize=(8, 5))

plt.plot(
    history.history["accuracy"],
    label="Training Accuracy"
)

plt.plot(
    history.history["val_accuracy"],
    label="Validation Accuracy"
)

plt.title(
    "Validator Training vs Validation Accuracy"
)

plt.xlabel("Epoch")
plt.ylabel("Accuracy")

plt.legend()

plt.savefig(
    "Model/validator_accuracy_graph.png"
)

plt.show()

# ======================
# LOSS GRAPH
# ======================

plt.figure(figsize=(8, 5))

plt.plot(
    history.history["loss"],
    label="Training Loss"
)

plt.plot(
    history.history["val_loss"],
    label="Validation Loss"
)

plt.title(
    "Validator Training vs Validation Loss"
)

plt.xlabel("Epoch")
plt.ylabel("Loss")

plt.legend()

plt.savefig(
    "Model/validator_loss_graph.png"
)

plt.show()