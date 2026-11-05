import tensorflow as tf

dataset = "LowerDataSet"

gen = tf.keras.preprocessing.image.ImageDataGenerator(
    rescale=1./255,
    validation_split=0.2
)

train_data = gen.flow_from_directory(
    dataset,
    target_size=(224, 224),
    batch_size=32,
    class_mode="categorical",
    subset="training",
    shuffle=False,
    seed=42
)

val_data = gen.flow_from_directory(
    dataset,
    target_size=(224, 224),
    batch_size=32,
    class_mode="categorical",
    subset="validation",
    shuffle=False,
    seed=42
)

print("\n==============================")
print("CLASS INDICES")
print("==============================")
print(train_data.class_indices)

print("\n==============================")
print("TRAINING IMAGES PER CLASS")
print("==============================")

for class_name, class_index in train_data.class_indices.items():
    count = sum(train_data.classes == class_index)
    print(f"{class_name}: {count}")

print("\n==============================")
print("VALIDATION IMAGES PER CLASS")
print("==============================")

for class_name, class_index in val_data.class_indices.items():
    count = sum(val_data.classes == class_index)
    print(f"{class_name}: {count}")

print("\n==============================")
print("TOTAL")
print("==============================")
print("Training:", len(train_data.classes))
print("Validation:", len(val_data.classes))
print("Total:", len(train_data.classes) + len(val_data.classes))