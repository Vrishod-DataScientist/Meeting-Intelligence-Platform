from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os
import shutil
from pathlib import Path
from typing import List

from database import get_db, Meeting
from models import MeetingResponse, SearchRequest, SearchResult
from services.transcription import TranscriptionService
from services.summarization import SummarizationService
from services.sentiment import SentimentAnalysisService
from services.topic_modeling import TopicModelingService
from services.search import SearchService

app = FastAPI(title="AI Meeting Intelligence Platform")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create uploads directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Initialize services
transcription_service = TranscriptionService()
summarization_service = SummarizationService()
sentiment_service = SentimentAnalysisService()
topic_service = TopicModelingService()
search_service = SearchService()

@app.post("/api/upload", response_model=MeetingResponse)
async def upload_meeting(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Upload and process meeting audio/video file"""
    try:
        # Validate file type
        allowed_extensions = {'.mp4', '.wav', '.mp3', '.avi', '.mov', '.mkv', '.m4a'}
        file_ext = Path(file.filename).suffix.lower()
        
        if file_ext not in allowed_extensions:
            raise HTTPException(status_code=400, detail=f"File type {file_ext} not supported")
        
        # Save uploaded file
        file_path = UPLOAD_DIR / file.filename
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Create database entry
        meeting = Meeting(filename=file.filename, file_path=str(file_path))
        db.add(meeting)
        db.commit()
        db.refresh(meeting)
        
        return meeting
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/process/{meeting_id}", response_model=MeetingResponse)
async def process_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Process meeting: transcribe, summarize, analyze sentiment and topics"""
    try:
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if not meeting:
            raise HTTPException(status_code=404, detail="Meeting not found")
        
        # Step 1: Transcription
        print(f"Transcribing meeting {meeting_id}...")
        transcription_result = transcription_service.transcribe(meeting.file_path)
        meeting.transcript = transcription_result['transcript']
        db.commit()
        
        # Step 2: Summarization
        print(f"Generating summary for meeting {meeting_id}...")
        summary_result = summarization_service.generate_summary(meeting.transcript)
        meeting.summary = summary_result['summary']
        meeting.action_items = summary_result['action_items']
        db.commit()
        
        # Step 3: Sentiment Analysis
        print(f"Analyzing sentiment for meeting {meeting_id}...")
        sentiment_result = sentiment_service.analyze_sentiment(meeting.transcript)
        meeting.sentiment_score = sentiment_result['sentiment_score']
        meeting.sentiment_label = sentiment_result['sentiment_label']
        db.commit()
        
        # Step 4: Topic Modeling
        print(f"Extracting topics for meeting {meeting_id}...")
        topics_result = topic_service.extract_topics(meeting.transcript)
        meeting.topics = topics_result['topics_json']
        db.commit()
        
        # Step 5: Index for search
        print(f"Indexing meeting {meeting_id}...")
        search_service.index_meeting(
            meeting.id,
            meeting.filename,
            meeting.transcript,
            meeting.summary
        )
        
        db.refresh(meeting)
        return meeting
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/meetings", response_model=List[MeetingResponse])
async def get_meetings(db: Session = Depends(get_db)):
    """Get all meetings"""
    meetings = db.query(Meeting).order_by(Meeting.created_at.desc()).all()
    return meetings

@app.get("/api/meetings/{meeting_id}", response_model=MeetingResponse)
async def get_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Get specific meeting details"""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting

@app.post("/api/search", response_model=List[SearchResult])
async def search_meetings(request: SearchRequest):
    """Search meetings by semantic similarity"""
    try:
        results = search_service.search(request.query, request.top_k)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/meetings/{meeting_id}")
async def delete_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Delete a meeting"""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    
    # Delete file
    if os.path.exists(meeting.file_path):
        os.remove(meeting.file_path)
    
    # Delete from database
    db.delete(meeting)
    db.commit()
    
    return {"message": "Meeting deleted successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
