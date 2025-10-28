import requests
from typing import Dict
import json

class SummarizationService:
    def __init__(self, ollama_url: str = "http://localhost:11434"):
        self.ollama_url = ollama_url
        self.model = "gemma:2b"  # Change to your preferred model
    
    def generate_summary(self, transcript: str) -> Dict[str, str]:
        """
        Generate comprehensive meeting summary with key topics, decisions, and action items
        """
        try:
            # Prompt for comprehensive summary
            summary_prompt = f"""
            Analyze the following meeting transcript and provide a comprehensive summary with the following sections:

            1. OVERVIEW: A brief 2-3 sentence summary of the meeting
            2. KEY TOPICS: List the main topics discussed (bullet points)
            3. DECISIONS MADE: List key decisions that were made (bullet points)
            4. ACTION ITEMS: List specific action items with responsible parties if mentioned (bullet points)
            5. NEXT STEPS: What should happen after this meeting

            Meeting Transcript:
            {transcript}

            Provide the summary in a clear, structured format.
            """
            
            response = requests.post(
                f"{self.ollama_url}/api/generate",
                json={
                    "model": self.model,
                    "prompt": summary_prompt,
                    "stream": False
                },
                timeout=120
            )
            
            if response.status_code == 200:
                summary = response.json().get('response', '')
                action_items = self._extract_action_items(summary)
                
                return {
                    'summary': summary,
                    'action_items': action_items
                }
            else:
                raise Exception(f"Ollama API error: {response.status_code}")
                
        except requests.exceptions.ConnectionError:
            # Fallback: Simple extractive summary if Ollama is not available
            return self._fallback_summary(transcript)
        except Exception as e:
            raise Exception(f"Summary generation error: {str(e)}")
    
    def _extract_action_items(self, summary: str) -> str:
        """Extract action items section from summary"""
        lines = summary.split('\n')
        action_section = []
        in_action_section = False
        
        for line in lines:
            if 'ACTION ITEMS' in line.upper() or 'ACTION ITEM' in line.upper():
                in_action_section = True
                continue
            elif in_action_section and (line.startswith('5.') or 'NEXT STEPS' in line.upper()):
                break
            elif in_action_section and line.strip():
                action_section.append(line.strip())
        
        return '\n'.join(action_section) if action_section else "No specific action items identified."
    
    def _fallback_summary(self, transcript: str) -> Dict[str, str]:
        """Fallback summary when Ollama is not available"""
        sentences = transcript.split('.')
        summary = '. '.join(sentences[:5]) + '.'
        return {
            'summary': f"OVERVIEW:\n{summary}\n\n(Note: Full AI summary unavailable. Please ensure Ollama is running.)",
            'action_items': "AI-based action item extraction unavailable."
        }
