import torch
import open_clip
from PIL import Image
from sklearn.metrics.pairwise import cosine_similarity

from image_model import (
    get_model,
    get_preprocess,
    get_device
)

model = get_model()
preprocess = get_preprocess()
device = get_device()


def get_image_embedding(image_path):
    """
    Generate embedding for an image.
    """

    image = preprocess(
        Image.open(image_path)
    ).unsqueeze(0).to(device)

    with torch.no_grad():
        embedding = model.encode_image(image)

    embedding = embedding / embedding.norm(dim=-1, keepdim=True)

    return embedding.cpu().numpy()


def compare_images(image1, image2):
    """
    Compare two images using cosine similarity.
    """

    emb1 = get_image_embedding(image1)
    emb2 = get_image_embedding(image2)

    score = cosine_similarity(
        emb1,
        emb2
    )[0][0]

    return round(float(score), 4)