import time

from speech import transcribe_audio
from classifier import classify_complaint
from cleaner import clean_text


def process_voice_complaint(audio_path):

    start = time.time()

    transcript = transcribe_audio(audio_path)

    transcript = clean_text(transcript)

    prediction = classify_complaint(transcript)

    end = time.time()

    return {

        "complaintType": prediction["complaintType"],
        "department": prediction["department"],

        "description": transcript,

        "confidence": prediction["confidence"],

        "method": prediction["method"],

        "processingTime": round(end - start, 2)
    }