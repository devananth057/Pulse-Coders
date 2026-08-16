from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from gps_utils import calculate_distance
from image_utils import compare_images

from config import (
    GPS_RADIUS,
    TEXT_WEIGHT,
    GPS_WEIGHT,
    IMAGE_WEIGHT,
    SIMILARITY_THRESHOLD
)


class DuplicateDetector:

    def __init__(self):
        pass

    def check_duplicate(
        self,
        complaint_type,
        description,
        latitude,
        longitude,
        new_image_path,
        complaints
    ):

        if len(complaints) == 0:
            return {
                "duplicate": False,
                "confidence": 0,
                "reason": "No complaints available in database."
            }

        # -----------------------------
        # Filter by Complaint Type
        # -----------------------------

        candidates = []

        for complaint in complaints:

            if complaint["complaintType"] == complaint_type:

                candidates.append(complaint)

        if len(candidates) == 0:

            return {

                "duplicate": False,

                "confidence": 0,

                "reason":
                    "No complaint of same type found."

            }

        # -----------------------------
        # GPS Filtering
        # -----------------------------

        nearby = []

        for complaint in candidates:

            distance = calculate_distance(

                latitude,

                longitude,

                complaint["latitude"],

                complaint["longitude"]

            )

            if distance <= GPS_RADIUS:

                nearby.append(

                    (complaint, distance)

                )

        if len(nearby) == 0:

            return {

                "duplicate": False,

                "confidence": 0,

                "reason":
                    "No nearby complaint found."

            }

        # -----------------------------
        # TF-IDF
        # -----------------------------

        texts = []

        for complaint in nearby:

            c = complaint[0]

            texts.append(

                c["complaintType"] +
                " " +
                c["description"]

            )

        vectorizer = TfidfVectorizer()

        matrix = vectorizer.fit_transform(texts)

        query = vectorizer.transform(

            [

                complaint_type +
                " " +
                description

            ]

        )

        # -----------------------------
        # Best Match
        # -----------------------------

        best_score = 0

        best = None

        for i, (complaint, distance) in enumerate(nearby):

            candidate_vector = matrix.getrow(i)

            text_similarity = cosine_similarity(
    query,
    candidate_vector
)[0][0]

            gps_score = max(

                0,

                1 - (distance / GPS_RADIUS)

            )

            image_similarity = compare_images(

                new_image_path,

                complaint["imagePath"]

            )

            final_score = (

                TEXT_WEIGHT * text_similarity +

                GPS_WEIGHT * gps_score +

                IMAGE_WEIGHT * image_similarity

            )

            if final_score > best_score:

                best_score = final_score

                best = (

                    complaint,

                    distance,

                    text_similarity,

                    image_similarity

                )

        if best is None:

            return {

                "duplicate": False,

                "confidence": 0

            }

        complaint, distance, text_similarity, image_similarity = best

        if best_score >= SIMILARITY_THRESHOLD:

            return {

                "duplicate": True,
                "matchedMongoId":
                    complaint["mongoId"],

                "datasetComplaintId":
                    complaint["datasetComplaintId"],

                "confidence":
                    round(best_score * 100, 2),

                "textSimilarity":
                    round(text_similarity, 3),

                "imageSimilarity":
                    round(image_similarity, 3),

                "distance":
                    round(distance, 2),

                "reason": {

                    "complaintType":
                        "Matched",

                    "gpsDistance":
                        f"{round(distance,2)} meters",

                    "textSimilarity":
                        f"{round(text_similarity*100,2)}%",

                    "imageSimilarity":
                        f"{round(image_similarity*100,2)}%",

                    "finalConfidence":
                        f"{round(best_score*100,2)}%"

                }

            }

        return {

            "duplicate": False,

            "confidence":
                round(best_score * 100, 2),

            "reason":
                "No duplicate complaint found."

        }