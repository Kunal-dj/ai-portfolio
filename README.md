# AI Portfolio: Chat with Kunal's AI

Instead of a resume, recruiters can chat with an AI that answers questions about me, using only the facts in my profile.

**Live demo:** https://ai-portfolio-bay-mu.vercel.app
**Backend API:** https://kunal-ai-portfolio-nia7.onrender.com/docs

> The backend is on a free plan, so the first response after a pause can take 30-60 seconds.

## Features

- Streaming chat answers, like ChatGPT
- Conversation memory (follow-up questions work)
- Job Description matching: fit score, strengths, missing skills, recommendation
- Honest by design: if something isn't in my profile, the AI says it doesn't know
- Dark mode, clear chat, copy response, and a mobile-friendly layout

## Tech Stack

- **Backend:** Python, FastAPI, Pydantic, Groq API (Llama 3.3 70B)
- **Frontend:** React (Vite), JavaScript, CSS
- **Deployment:** Render (backend), Vercel (frontend)

## How It Works

1. My details live in `backend/data/candidate.json`.
2. A system prompt tells the model to answer only from that data and never guess.
3. The frontend sends the full conversation to `/chat`, and the reply streams back.
4. `/match` asks the model for structured JSON, validated with Pydantic.

<!-- ## Screenshots

![Chat](screenshots/chat.png)
![Job Match](screenshots/match.png) -->

## Run Locally

Backend:

    cd backend
    uv venv
    .venv\Scripts\activate
    uv pip install -r requirements.txt
    # create backend/.env with GROQ_API_KEY=your_key
    uvicorn main:app --reload

Frontend:

    cd frontend
    npm install
    # create frontend/.env with VITE_API_URL=http://127.0.0.1:8000
    npm run dev