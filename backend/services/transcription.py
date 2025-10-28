import whisper
import torch
from pathlib import Path
import os
import subprocess

class TranscriptionService:
    def __init__(self):
        """Initialize Whisper model"""
        try:
            # Load Whisper model (use 'base' for faster processing)
            device = "cuda" if torch.cuda.is_available() else "cpu"
            print(f"Loading Whisper model on {device}...")
            self.model = whisper.load_model("base", device=device)
            print("Whisper model loaded successfully!")
        except Exception as e:
            print(f"Error loading Whisper model: {e}")
            raise
    
    def extract_audio_from_video(self, video_path: str, audio_path: str):
        """Extract audio from video file using moviepy"""
        try:
            from moviepy.editor import VideoFileClip
            print(f"Extracting audio from {video_path}...")
            video = VideoFileClip(video_path)
            video.audio.write_audiofile(audio_path, logger=None, verbose=False)
            video.close()
            print(f"Audio extracted to {audio_path}")
            return audio_path
        except Exception as e:
            print(f"Error extracting audio: {str(e)}")
            # If moviepy fails, try ffmpeg directly
            return self._extract_audio_ffmpeg(video_path, audio_path)
    
    def _extract_audio_ffmpeg(self, video_path: str, audio_path: str):
        """Fallback: Extract audio using ffmpeg directly"""
        try:
            # Check if ffmpeg is available
            subprocess.run(['ffmpeg', '-version'], 
                         capture_output=True, 
                         check=True)
            
            # Extract audio
            cmd = [
                'ffmpeg', '-i', video_path,
                '-vn', '-acodec', 'pcm_s16le',
                '-ar', '16000', '-ac', '1',
                audio_path, '-y'
            ]
            subprocess.run(cmd, capture_output=True, check=True)
            return audio_path
        except FileNotFoundError:
            raise Exception("FFmpeg not found. Please install FFmpeg or upload audio files directly.")
        except subprocess.CalledProcessError as e:
            raise Exception(f"FFmpeg error: {e}")
    
    def transcribe(self, file_path: str) -> dict:
        """
        Transcribe audio/video file
        Returns: dict with transcript, segments, and language
        """
        try:
            print(f"Starting transcription for {file_path}...")
            
            # If video file, extract audio first
            audio_path = file_path
            video_extensions = ('.mp4', '.avi', '.mov', '.mkv', '.m4v', '.webm')
            
            if file_path.lower().endswith(video_extensions):
                audio_path = file_path.rsplit('.', 1)[0] + '_audio.wav'
                try:
                    self.extract_audio_from_video(file_path, audio_path)
                except Exception as e:
                    print(f"Audio extraction failed: {e}")
                    print("Attempting to transcribe video directly...")
                    audio_path = file_path
            
            # Verify file exists
            if not os.path.exists(audio_path):
                raise Exception(f"Audio file not found: {audio_path}")
            
            print(f"Transcribing {audio_path} with Whisper...")
            
            # Transcribe with Whisper
            result = self.model.transcribe(
                audio_path,
                language='en',
                task='transcribe',
                verbose=False,
                fp16=False  # Use FP32 for CPU compatibility
            )
            
            print("Transcription complete!")
            
            # Clean up extracted audio if it was a video
            if audio_path != file_path and os.path.exists(audio_path):
                try:
                    os.remove(audio_path)
                    print(f"Cleaned up temporary audio file: {audio_path}")
                except:
                    pass
            
            # Format transcript with timestamps
            formatted_transcript = self._format_transcript(result['segments'])
            
            return {
                'transcript': result['text'],
                'formatted_transcript': formatted_transcript,
                'segments': result['segments'],
                'language': result['language']
            }
            
        except Exception as e:
            print(f"Transcription error: {str(e)}")
            raise Exception(f"Transcription error: {str(e)}")
    
    def _format_transcript(self, segments: list) -> str:
        """Format transcript with timestamps"""
        formatted = []
        for segment in segments:
            start_time = self._format_time(segment['start'])
            end_time = self._format_time(segment['end'])
            text = segment['text'].strip()
            formatted.append(f"[{start_time} - {end_time}] {text}")
        return "\n".join(formatted)
    
    def _format_time(self, seconds: float) -> str:
        """Convert seconds to MM:SS format"""
        minutes = int(seconds // 60)
        secs = int(seconds % 60)
        return f"{minutes:02d}:{secs:02d}"
