from fastapi import FastAPI, UploadFile, File, Form
import shutil
import os
import json

from duplicate_detector import DuplicateDetector

app = FastAPI(
    title="CivicPulse AI API",
    version="3.0.0",
    description="Duplicate Complaint Detection using MongoDB + Text + GPS + Image"
)

print("Loading Duplicate Detector...")

detector = DuplicateDetector()

print("AI Ready!")

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.get("/")
def home():
    return {
        "message": "CivicPulse Duplicate AI Running"
    }


@app.post("/check-duplicate")
async def check_duplicate(

    complaintType: str = Form(...),
    description: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),

    existingComplaints: str = Form(...),

    image: UploadFile = File(...)

):

    # --------------------------
    # Save Uploaded Image
    # --------------------------

    if image.filename is None:
        return {
            "duplicate": False,
            "reason": "Image filename missing."
        }

    image_path = os.path.join(
        UPLOAD_FOLDER,
        image.filename
    )

    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(
            image.file,
            buffer
        )

    # --------------------------
    # Convert MongoDB JSON
    # --------------------------

    complaints = json.loads(
        existingComplaints
    )

    # --------------------------
    # Duplicate Detection
    # --------------------------

    result = detector.check_duplicate(

        complaintType,

        description,

        latitude,

        longitude,

        image_path,

        complaints

    )

    return result