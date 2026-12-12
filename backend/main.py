import pickle
from pathlib import Path

import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.sequence import pad_sequences

# paths to the saved files (works no matter where you run it from)
MODELS_DIR = Path(__file__).resolve().parent.parent / "models"

model = load_model(MODELS_DIR / "sentiment_rnn.keras")
with open(MODELS_DIR / "tokenizer.pkl", "rb") as f:
    tokenizer = pickle.load(f)

app = FastAPI(title="Review Rating API")

# lets your frontend call this API later
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Review(BaseModel):
    text: str


@app.get("/")
def home():
    return {"message": "Review Rating API is running"}


@app.post("/predict")
def predict(review: Review):
    seq = tokenizer.texts_to_sequences([review.text])
    padded = pad_sequences(seq, maxlen=200, padding="post")   # same 200 as training
    probs = model.predict(padded)[0]
    rating = int(np.argmax(probs)) + 1
    return {
        "rating": rating,
        "confidence": round(float(np.max(probs)), 2),
        "probabilities": {str(i + 1): round(float(p), 2) for i, p in enumerate(probs)},
    }