
import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai

from knowledge import PEST_KNOWLEDGE

load_dotenv()

app = FastAPI(
    title="AI Pest Information Assistant",
    description="Educational agricultural pest information API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("GEMINI_API_KEY")
model_name = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

client = genai.Client(api_key=api_key) if api_key else None


class ChatRequest(BaseModel):
    question: str
    crop: str = "Paddy"
    language: str = "English"


class ChatResponse(BaseModel):
    answer: str
    crop: str


@app.get("/")
def home():
    return {
        "status": "online",
        "message": "AI Pest Information Assistant API is running"
    }


@app.get("/crops")
def get_crops():
    return {
        "crops": ["Paddy", "Arecanut", "Coconut", "Tomato", "Maize"]
    }


@app.get("/experts")
def get_experts():
    return {
        "message": "For pest confirmation and treatment decisions, contact your nearest Krishi Vigyan Kendra (KVK), agricultural university or district agriculture office.",
        "directory": "https://kvk.icar.gov.in/"
    }


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a question."
        )

    if request.crop not in [
        "Paddy", "Arecanut", "Coconut", "Tomato", "Maize"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Unsupported crop selection."
        )

    if not client:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured."
        )

    relevant_pests = [
        pest for pest in PEST_KNOWLEDGE
        if pest["crop"].lower() == request.crop.lower()
    ]

    knowledge_context = "\n".join([
        f"""
        Pest: {pest['pest']}
        Symptoms: {pest['symptoms']}
        Description: {pest['description']}
        Prevention: {pest['prevention']}
        """
        for pest in relevant_pests
    ])

    prompt = f"""
You are an educational AI Pest Information Assistant
helping farmers understand common agricultural pests.

Selected crop: {request.crop}
Farmer's question: {request.question}
Required response language: {request.language}

CURATED PEST KNOWLEDGE:
{knowledge_context}

INSTRUCTIONS:

1. Explain agricultural information in simple language.
2. Use the curated knowledge when relevant.
3. Do not claim that a pest is definitely present based only
   on a text description.
4. If evidence is insufficient, explain what additional
   symptoms or photographs are needed.
5. Never invent pest identification or scientific facts.
6. Do not prescribe pesticides, chemical dosages or
   application schedules.
7. Explain general preventive and monitoring practices.
8. Recommend confirmation by an agricultural expert
   before treatment decisions.
9. If the question is unrelated to agriculture or pests,
   politely explain the assistant's scope.
10. Respond in {request.language}.

Structure your response with:
- Possible pest information
- Symptoms to look for
- General preventive measures
- Expert recommendation

If the supplied knowledge does not cover the question,
clearly state that the information is insufficient.
"""

    try:
        response = client.models.generate_content(
            model=model_name,
            contents=prompt
        )

        answer = response.text

        if not answer:
            raise ValueError("Empty AI response")

        return ChatResponse(
            answer=answer,
            crop=request.crop
        )

    except Exception as error:
        print("Gemini error:", str(error))
        raise HTTPException(
            status_code=502,
            detail="Unable to generate an answer right now. Please try again."
        )
