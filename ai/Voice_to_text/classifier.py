from config import CATEGORIES,DEPARTMENTS


def classify_complaint(text):

    text_lower = text.lower()

    # Keyword Matching
    for category, keywords in CATEGORIES.items():

        for keyword in keywords:

            if keyword in text_lower:

                return {
                    "complaintType": category,
                    "department": DEPARTMENTS[category],
                    "confidence": 1.0,
                    "method": "Keyword Match"
                }

    # If no keyword matches
    return {
        "complaintType": "Others",
        "department": "General",
        "confidence": 0.0,
        "method": "No Match"
    }