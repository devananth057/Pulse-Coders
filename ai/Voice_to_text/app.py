from fastapi import FastAPI, UploadFile, File, Form
import shutil
import os

from processor import process_voice_complaint

app = FastAPI(
    title="Voice Complaint AI",
    version="1.0.0"
)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.get("/")
def home():
    return {
        "message": "Voice Complaint AI Running"
    }


@app.post("/processVoiceComplaint")
async def process_voice(
    audio: UploadFile = File(...),
    image: UploadFile = File(...),
    latitude: float = Form(...),
    longitude: float = Form(...)
):

    # Validate filenames
    if audio.filename is None:
        return {
            "success": False,
            "message": "Audio filename is missing."
        }

    if image.filename is None:
        return {
            "success": False,
            "message": "Image filename is missing."
        }

    # Save audio
    audio_path = os.path.join(UPLOAD_FOLDER, audio.filename)

    with open(audio_path, "wb") as buffer:
        shutil.copyfileobj(audio.file, buffer)

    # Save image
    image_path = os.path.join(UPLOAD_FOLDER, image.filename)

    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    # Process voice
    result = process_voice_complaint(audio_path)

    return {
        "success": True,
        "complaintType": result["complaintType"],
        "department": result["department"],
        "description": result["description"],
        "confidence": result["confidence"],
        "method": result["method"],
        "processingTime": result["processingTime"],

        # Return GPS back to backend
        "latitude": latitude,
        "longitude": longitude,

        # Return uploaded image
        "image": image.filename,

        # Frontend asks user to confirm
        "requiresConfirmation": True
    }