import os
import tensorflow as tf
import json

os.makedirs("Model", exist_ok=True)

ImageDataGenerator = tf.keras.preprocessing.image.ImageDataGenerator
Sequential = tf.keras.models.Sequential
Input = tf.keras.layers.Input
Conv2D = tf.keras.layers.Conv2D
MaxPooling2D = tf.keras.layers.MaxPooling2D
Flatten = tf.keras.layers.Flatten
Dense = tf.keras.layers.Dense
Dropout = tf.keras.layers.Dropout
EarlyStopping = tf.keras.callbacks.EarlyStopping

BatchNormalization = tf.keras.layers.BatchNormalization

# ======================
# DATASET
# ======================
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
    fill_mode='nearest'
)

val_gen = ImageDataGenerator(
    rescale=1./255,
    validation_split=0.2
)

train_data = train_gen.flow_from_directory(
    "LowerDataSet",
    target_size=(224,224),
    batch_size=32,
    class_mode='categorical',
    subset='training',
    seed=42
)

val_data = val_gen.flow_from_directory(
    "LowerDataSet",
    target_size=(224,224),
    batch_size=32,
    class_mode='categorical',
    subset='validation',
    shuffle=False,
    seed=42
)

# ======================
# SAVE CLASS LABELS
# ======================
with open("Model/lower_classes.json", "w") as f:
    json.dump(train_data.class_indices, f, indent=4)

print("Detected Classes:")
print(train_data.class_indices)

# ======================
# CNN MODEL
# ======================

model = Sequential([
    Input(shape=(224,224,3)),

    Conv2D(32,(3,3),activation='relu'),
    MaxPooling2D(2,2),

    Conv2D(64,(3,3),activation='relu'),
    MaxPooling2D(2,2),

    Conv2D(128,(3,3),activation='relu'),
    MaxPooling2D(2,2),

    Flatten(),

    Dense(128,activation='relu'),
    Dropout(0.5),

    Dense(train_data.num_classes,activation='softmax')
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
# EARLY STOPPING
# ======================
early_stop = EarlyStopping(
    monitor='val_accuracy',
    patience=3,
    mode='max',
    restore_best_weights=True
)

ReduceLROnPlateau = tf.keras.callbacks.ReduceLROnPlateau

reduce_lr = ReduceLROnPlateau(
    monitor="val_loss",
    factor=0.2,
    patience=2,
    min_lr=1e-6,
    verbose=1
)

# ======================
# MODEL CHECKPOINT
# ======================
ModelCheckpoint = tf.keras.callbacks.ModelCheckpoint

checkpoint = ModelCheckpoint(
    "Model/lower_model.keras",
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
    callbacks=[
    early_stop,
    checkpoint,
    reduce_lr
]
)

# ======================
# SAVE MODEL
# ======================

model = tf.keras.models.load_model("Model/lower_model.keras")

print("Training Complete!")
print("Best Validation Accuracy:",
      max(history.history["val_accuracy"]))
loss, accuracy = model.evaluate(val_data)

print(f"Validation Accuracy: {accuracy*100:.2f}%")

from sklearn.metrics import confusion_matrix, classification_report
import matplotlib.pyplot as plt
import numpy as np

# Reset the validation generator
val_data.reset()

# ======================
# PREDICT VALIDATION SET
# ======================
predictions = model.predict(val_data)

predicted_classes = np.argmax(predictions, axis=1)

true_classes = val_data.classes

class_names = list(val_data.class_indices.keys())


# ==========================
# FIND MISCLASSIFIED IMAGES
# ==========================

misclassified = []

filenames = val_data.filenames

for i in range(len(true_classes)):

    if true_classes[i] != predicted_classes[i]:

        confidence = predictions[i][predicted_classes[i]] * 100

        misclassified.append({
            "filename": filenames[i],
            "actual": class_names[true_classes[i]],
            "predicted": class_names[predicted_classes[i]],
            "confidence": confidence
        })

print("\n==============================")
print("MISCLASSIFIED IMAGES")
print("==============================")

print(f"Total misclassified: {len(misclassified)}")
print(f"Total validation images: {len(true_classes)}")

for item in misclassified:

    print(
        f"\nFile: {item['filename']}"
        f"\nActual: {item['actual']}"
        f"\nPredicted: {item['predicted']}"
        f"\nConfidence: {item['confidence']:.2f}%"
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
print(classification_report(
    true_classes,
    predicted_classes,
    target_names=class_names
))

# ======================
# PLOT CONFUSION MATRIX
# ======================
plt.figure(figsize=(6,6))

plt.imshow(cm, cmap="Blues")

plt.title("Lower Canopy Confusion Matrix")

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

plt.savefig("Model/lower_confusion_matrix.png")

plt.show()

# ==========================
# TRAINING ACCURACY GRAPH
# ==========================

plt.figure(figsize=(8,5))

plt.plot(history.history['accuracy'], label='Training Accuracy')
plt.plot(history.history['val_accuracy'], label='Validation Accuracy')

plt.title("Training vs Validation Accuracy")
plt.xlabel("Epoch")
plt.ylabel("Accuracy")
plt.legend()

plt.savefig("lower_accuracy_graph.png")
plt.show()

# ==========================
# TRAINING LOSS GRAPH
# ==========================

plt.figure(figsize=(8,5))

plt.plot(history.history['loss'], label='Training Loss')
plt.plot(history.history['val_loss'], label='Validation Loss')

plt.title("Training vs Validation Loss")
plt.xlabel("Epoch")
plt.ylabel("Loss")
plt.legend()

plt.savefig("lower_loss_graph.png")
plt.show()
