from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
from models import Text2SqlRequest
from utils.db_registry import REGISTERD_DBS
from utils.generate_prompt import build_prompt
from config import settings

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:3000'],
    allow_methods=['*'],
    allow_headers=['*']
)


@app.get("/database")
def list_databases():
    """returns list of predefined dbs"""
    print(REGISTERD_DBS,"reee")
    # return [{"id": db.id, "display_name": db.display_name} for db in REGISTERD_DBS]
    return REGISTERD_DBS

@app.post("/generate")
async def generate_text(request: Text2SqlRequest):
    print(request)
    question = request.question
    db_id = request.db_id
    headers = {"Authorization": f"Bearer {settings.HF_API_KEY}"}
    payload = {"inputs": question}
    prompt = build_prompt(db_id=db_id, question=request.question)
    print(prompt,"prompt")
    async with httpx.AsyncClient(timeout=120) as client:
        response = await client.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False
            },
        )
        response.raise_for_status()
        data = response.json()

    return {"response": data["response".strip()]}
    
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)