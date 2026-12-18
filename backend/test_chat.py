from groq import Groq
from config import GROQ_API_KEY, MODEL_NAME
from prompts import build_system_prompt

client = Groq(api_key=GROQ_API_KEY)

messages = [
    {"role": "system", "content": build_system_prompt()},
    {"role": "user", "content": "Tell me about this candidate."},
]

response = client.chat.completions.create(
    model=MODEL_NAME,
    messages=messages,
)

print(response.choices[0].message.content)