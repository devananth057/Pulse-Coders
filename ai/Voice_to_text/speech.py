from faster_whisper import WhisperModel

print("Loading Whisper Base Model...")

model = WhisperModel(
    "base",
    device="cpu",
    compute_type="int8"
)

print("Whisper Ready")


def transcribe_audio(audio_path):

    segments, _ = model.transcribe(
        audio_path,
        language="en",      # Skip language detection
        beam_size=1,         # Faster decoding
        vad_filter=True      # Ignore silence
    )

    transcript = " ".join(segment.text.strip() for segment in segments)

    return transcript