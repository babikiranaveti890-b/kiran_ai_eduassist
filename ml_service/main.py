from fastapi import FastAPI
from pydantic import BaseModel, Field
from sklearn.tree import DecisionTreeClassifier

app = FastAPI(title="AI EduAssist Student ML Service", version="1.0.0")

# Demo training examples only: [accuracy percentage, previous difficulty encoded]
# difficulty: easy=0, medium=1, hard=2
X = [
    [20, 0], [35, 0], [45, 1], [48, 2],
    [55, 0], [60, 1], [65, 1], [70, 1],
    [82, 0], [85, 1], [90, 1], [95, 2],
]
y = [0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2]
model = DecisionTreeClassifier(max_depth=3, random_state=42)
model.fit(X, y)

LEVELS = {0: "easy", 1: "medium", 2: "hard"}

class PredictionInput(BaseModel):
    accuracy: float = Field(ge=0, le=100)
    current_difficulty: str = "easy"

@app.get("/health")
def health():
    return {"status": "ok", "service": "student-ml"}

@app.post("/predict-difficulty")
def predict(payload: PredictionInput):
    if payload.current_difficulty not in ("easy", "medium", "hard"):
        return {"message": "current_difficulty must be easy, medium or hard"}
    encoded = {"easy": 0, "medium": 1, "hard": 2}[payload.current_difficulty]
    prediction = int(model.predict([[payload.accuracy, encoded]])[0])
    return {
        "accuracy": payload.accuracy,
        "currentDifficulty": payload.current_difficulty,
        "recommendedDifficulty": LEVELS[prediction],
        "note": "Demo model trained on sample data; validate with real, consented evaluation data."
    }
