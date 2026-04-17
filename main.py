import os
import shutil
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager

from sarvam_testing.speech_to_text import speech_to_text

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure sarvam_frontend directory exists so StaticFiles doesn't crash if empty/uncreated
    os.makedirs("sarvam_frontend", exist_ok=True)
    yield

app = FastAPI(title="Speech to Text Server", lifespan=lifespan)

@app.post("/api/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded")
        
    temp_dir = "./temp_uploads"
    os.makedirs(temp_dir, exist_ok=True)
    
    file_path = os.path.join(temp_dir, file.filename)
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        print(f"Processing audio file: {file_path}")
        result = speech_to_text(file_path=file_path)
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
app.mount("/", StaticFiles(directory="sarvam_frontend", html=True), name="frontend")
