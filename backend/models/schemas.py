from pydantic import BaseModel, Field
from typing import List

class Text2SqlRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=500, description="Natural language question to convert to SQL")
    db_id: str = Field(..., min_length=1, max_length=500, description="Natural language question to convert to SQL")
class PredictionResponse(BaseModel):
    label: str
    score: float

class BatchPredictuinRequest(BaseModel):
    texts: List[str] = Field(..., min_length=1, max_length=32, description="A list of texts to classifiy")
    