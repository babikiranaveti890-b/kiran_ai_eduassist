# Kiran Module — AI EduAssist

A runnable starter implementation for Kiran's responsibilities:
- Quiz engine (MCQ generation, answer checking, instant feedback)
- Student model (attempt history, topic accuracy, weak topics)
- Adaptive difficulty (easy / medium / hard)
- Weekly study plan
- Small ML model (scikit-learn) for difficulty recommendation
- Evaluation endpoints

## Architecture
- Node.js + Express + MongoDB: quiz, attempts, student progress, study plan APIs
- Python + FastAPI + scikit-learn: ML difficulty prediction service
- Optional OpenAI quiz generation: falls back to built-in sample questions if no API key is configured

This is a development starter, not a production-ready system. Add authentication, authorization, input limits, privacy controls and deployment secrets before real student use.

## Requirements
- Node.js 20+
- Python 3.10+
- MongoDB running locally or a MongoDB Atlas connection string

## 1. Start MongoDB
Install MongoDB Community Server or create an Atlas database. Set `MONGODB_URI` in `backend/.env`.

## 2. Start backend API
```bash
cd backend
copy .env.example .env
npm install
npm run dev
```
On macOS/Linux, use `cp .env.example .env`.
API: http://127.0.0.1:5000
Health: http://127.0.0.1:5000/health

## 3. Start ML service
Open another terminal:
```bash
cd ml_service
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```
ML docs: http://127.0.0.1:8001/docs

## 4. Try the API
Create a quiz:
```http
POST http://127.0.0.1:5000/api/quizzes/generate
Content-Type: application/json

{"topic":"Python basics","count":5,"difficulty":"easy"}
```

Submit answers:
```http
POST http://127.0.0.1:5000/api/quizzes/QUIZ_ID/submit
Content-Type: application/json

{"studentId":"student-001","answers":[{"questionId":"QUESTION_ID","selectedOption":"A"}]}
```
Use the actual `quizId` and `questionId` returned by the first request.

Get progress:
```http
GET http://127.0.0.1:5000/api/students/student-001/progress
```

Get a weekly study plan:
```http
POST http://127.0.0.1:5000/api/study-plan
Content-Type: application/json

{"studentId":"student-001"}
```

## API routes
- `POST /api/quizzes/generate`
- `GET /api/quizzes/:quizId`
- `POST /api/quizzes/:quizId/submit`
- `GET /api/students/:studentId/progress`
- `GET /api/students/:studentId/history`
- `POST /api/study-plan`
- `GET /api/evaluation/summary`

## OpenAI (optional)
Set `OPENAI_API_KEY` in `backend/.env` to enable AI-generated MCQs. If unset, the API uses safe built-in sample questions. Never place API keys in Flutter.

## Notes
- A topic is marked weak when accuracy is below 60%.
- Difficulty increases above 80% accuracy and decreases below 50%, matching the supplied project plan.
- The ML service uses a small demo dataset. Replace it with consented, anonymized, real evaluation data before drawing conclusions.
