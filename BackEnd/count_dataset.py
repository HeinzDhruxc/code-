import os

dataset = "LowerDataSet"

print("Counting images in LowerDataSet...\n")

for folder in sorted(os.listdir(dataset)):
    folder_path = os.path.join(dataset, folder)

    if os.path.isdir(folder_path):
        image_count = 0

        for file in os.listdir(folder_path):
            if file.lower().endswith((".jpg", ".jpeg", ".png")):
                image_count += 1

        print(f"{folder}: {image_count} images")