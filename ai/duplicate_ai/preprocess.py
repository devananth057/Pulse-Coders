import re
import string
import nltk
from nltk.corpus import stopwords

# Download stopwords only if they are not already installed
try:
    stopwords.words("english")
except LookupError:
    nltk.download("stopwords")

# Load English stopwords
STOP_WORDS = set(stopwords.words("english"))


def preprocess_text(text):
    """
    Clean complaint text for TF-IDF.
    """

    # Handle missing values
    if text is None:
        return ""

    text = str(text)

    # Convert to lowercase
    text = text.lower()

    # Remove punctuation
    text = text.translate(str.maketrans("", "", string.punctuation))

    # Remove numbers
    text = re.sub(r"\d+", "", text)

    # Remove extra spaces
    text = re.sub(r"\s+", " ", text).strip()

    # Remove stopwords
    words = text.split()
    words = [word for word in words if word not in STOP_WORDS]

    return " ".join(words)