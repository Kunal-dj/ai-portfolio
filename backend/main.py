import json
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from groq import Groq

from config import GROQ_API_KEY, MODEL_NAME
from prompts import build_system_prompt, build_match_prompt
from schemas import ChatRequest, MatchRequest, MatchResult

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=GROQ_API_KEY)


@app.get("/")
def health():
    return {"status": "ok"}


@app.post("/chat")
def chat(request: ChatRequest):
    messages = [{"role": "system", "content": build_system_prompt()}]
    messages += [m.model_dump() for m in request.messages]

    def token_stream():
        stream = client.chat.completions.create(
            model=MODEL_NAME,
            messages=messages,
            stream=True,
        )
        for chunk in stream:
            text = chunk.choices[0].delta.content
            if text:
                yield text

    return StreamingResponse(token_stream(), media_type="text/plain")


@app.post("/match", response_model=MatchResult)
def match(request: MatchRequest):
    response = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": build_match_prompt()},
            {"role": "user", "content": f"JOB DESCRIPTION:\n{request.job_description}"},
        ],
        response_format={"type": "json_object"},
        temperature=0.2,
    )
    data = json.loads(response.choices[0].message.content)
    return MatchResult(**data)