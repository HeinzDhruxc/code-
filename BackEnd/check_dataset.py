import os

dataset = "LowerDataSet"

for class_name in sorted(os.listdir(dataset)):
    class_path = os.path.join(dataset, class_name)

    if os.path.isdir(class_path):
        files = [
            f for f in os.listdir(class_path)
            if f.lower().endswith((".jpg", ".jpeg", ".png", ".bmp", ".webp"))
        ]

        print(f"{class_name}: {len(files)} images")