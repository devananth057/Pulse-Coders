from image_utils import compare_images

print("=" * 60)
print("IMAGE SIMILARITY TEST")
print("=" * 60)

score1 = compare_images(
    "images/Pothole_1.jpg",
    "images/Pothole_1.jpg"
)

print("\nPothole vs Pothole")
print("Similarity:", score1)

score2 = compare_images(
    "images/Pothole_1.jpg",
    "images/Garbage_1.jpg"
)

print("\nPothole vs Garbage")
print("Similarity:", score2)

score3 = compare_images(
    "images/Garbage_1.jpg",
    "images/Garbage_2.jpg"
)

print("\nGarbage vs Garbage")
print("Similarity:", score3)

score4 = compare_images(
    "images/Pothole_2.jpg",
    "images/Garbage_3.jpg"
)

print("\nPothole vs Garbage 3")
print("Similarity:", score4)