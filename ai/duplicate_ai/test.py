from model import ComplaintModel
from duplicate_detector import DuplicateDetector


print("=" * 60)
print("Loading CivicPulse AI Model")
print("=" * 60)

model = ComplaintModel("cleaned_311.csv")

detector = DuplicateDetector(model)

print("\nModel Loaded Successfully!\n")


test_cases = [

    {
        "complaint_type": "Traffic Signal Condition",
        "description": "Controller not working near traffic signal",
        "latitude": 40.6353,
        "longitude": -74.0168,
        "image_path": "images/Pothole_1.jpg"
    },

    {
        "complaint_type": "HEATING",
        "description": "No heat in apartment building",
        "latitude": 40.6566,
        "longitude": -73.9580,
        "image_path": "images/Garbage_1.jpg"
    },

    {
        "complaint_type": "Street Condition",
        "description": "Large pothole near bus stand",
        "latitude": 40.7300,
        "longitude": -73.9900,
        "image_path": "images/Pothole_2.jpg"
    }

]


for i, complaint in enumerate(test_cases, start=1):

    print("=" * 60)
    print(f"TEST CASE {i}")
    print("=" * 60)

    print("Complaint Type :", complaint["complaint_type"])
    print("Description    :", complaint["description"])
    print()

    result = detector.check_duplicate(

        complaint["complaint_type"],
        complaint["description"],
        complaint["latitude"],
        complaint["longitude"],
        complaint["image_path"]

    )

    print(result)
    print()