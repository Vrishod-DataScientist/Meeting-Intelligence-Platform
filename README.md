# AI Meeting Intelligence Platform

Complete solution for processing meeting recordings with AI-powered transcription, summarization, sentiment analysis, and semantic search.

## Prerequisites

- Python 3.8+
- Node.js 16+
- Ollama (for LLM summaries)
- FFmpeg (for video processing)

## Backend Setup

1. Create virtual environment:

cd backend
python -m venv venv
source venv/bin/activate # On Windows: venv\Scripts\activate

2. Install dependencies:

pip install -r requirements.txt

3. Install Ollama and pull model:

ollama pull gemma:2b

4. Run backend:

python main.py

Backend runs at `http://localhost:8000`


## Frontend Setup

1. Install dependencies:

cd frontend
npm install


2. Run development server:

npm run dev

Frontend runs at `http://localhost:5173`

## Usage

1. Navigate to Upload page
2. Upload audio/video file (MP4, WAV, MP3, etc.)
3. Wait for processing (2-5 minutes depending on file size)
4. View meeting dashboard with:
   - Full transcript
   - AI-generated summary
   - Sentiment analysis
   - Key topics
   - Action items
5. Use semantic search to find relevant meetings

## API Endpoints

- `POST /api/upload` - Upload meeting file
- `POST /api/process/{id}` - Process uploaded meeting
- `GET /api/meetings` - List all meetings
- `GET /api/meetings/{id}` - Get meeting details
- `POST /api/search` - Semantic search
- `DELETE /api/meetings/{id}` - Delete meeting

## Technologies

- **Backend**: FastAPI, SQLAlchemy, Whisper, Transformers, BERTopic, ChromaDB
- **Frontend**: React, Tailwind CSS, Axios, D3.js
- **AI/ML**: OpenAI Whisper, Ollama (LLama2), HuggingFace Transformers

## License

MIT
