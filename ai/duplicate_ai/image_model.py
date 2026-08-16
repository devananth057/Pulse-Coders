import torch
import open_clip

print("Loading OpenCLIP Model...")

# Select device (GPU if available, otherwise CPU)
device = "cuda" if torch.cuda.is_available() else "cpu"

# Load pretrained model
model, _, preprocess = open_clip.create_model_and_transforms(
    "ViT-B-32",
    pretrained="laion2b_s34b_b79k"
)

model = model.to(device)
model.eval()

print(f"Device : {device}")
print("OpenCLIP Model Loaded Successfully!")

# Getter functions
def get_model():
    return model

def get_preprocess():
    return preprocess

def get_device():
    return device