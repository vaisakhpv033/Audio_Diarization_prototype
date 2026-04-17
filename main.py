import os
import shutil
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, BackgroundTasks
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

def cleanup_file(path: str):
    try:
        if os.path.exists(path):
            os.remove(path)
            print(f"Cleaned up file: {path}")
    except Exception as e:
        print(f"Failed to clean up file {path}: {e}")

@app.post("/api/transcribe")
async def transcribe_audio(file: UploadFile = File(...), mode: str = Form("translate"), background_tasks: BackgroundTasks = BackgroundTasks()):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded")
        
    temp_dir = "./temp_uploads"
    os.makedirs(temp_dir, exist_ok=True)
    
    file_path = os.path.join(temp_dir, file.filename)
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        print(f"Processing audio file: {file_path}")
        result = speech_to_text(file_path=file_path, mode=mode)
        
        # Schedule cleanup of the uploaded audio file
        background_tasks.add_task(cleanup_file, file_path)
        
        return JSONResponse(content=result)
    except Exception as e:
        # Try to clean it up even if it failed midway
        background_tasks.add_task(cleanup_file, file_path)
        raise HTTPException(status_code=500, detail=str(e))
        
app.mount("/", StaticFiles(directory="sarvam_frontend", html=True), name="frontend")
