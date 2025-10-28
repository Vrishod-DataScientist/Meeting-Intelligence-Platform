from transformers import pipeline, AutoTokenizer
import numpy as np
import re

class SentimentAnalysisService:
    def __init__(self):
        model_id = "distilbert-base-uncased-finetuned-sst-2-english"
        self.sentiment_analyzer = pipeline("sentiment-analysis", model=model_id, tokenizer=model_id)
        self.tokenizer = AutoTokenizer.from_pretrained(model_id)

    def analyze_sentiment(self, transcript: str) -> dict:
        try:
            # Sentence splitting (can use nltk, here regex for demo)
            sentences = re.split(r'(?<=[.!?]) +', transcript)
            results = []
            chunk_tokens = []
            chunk_texts = []
            cur_length = 0

            for sent in sentences:
                tokens = self.tokenizer.encode(sent, add_special_tokens=False)
                # If next sentence would exceed 512, flush chunk
                if cur_length + len(tokens) > 512 and chunk_tokens:
                    chunk = self.tokenizer.decode(chunk_tokens, skip_special_tokens=True)
                    if chunk.strip():
                        result = self.sentiment_analyzer(chunk[:512])[0]
                        results.append(result)
                    chunk_tokens = []
                    chunk_texts = []
                    cur_length = 0
                chunk_tokens += tokens
                chunk_texts.append(sent)
                cur_length += len(tokens)
            # Last chunk
            if chunk_tokens:
                chunk = self.tokenizer.decode(chunk_tokens[:512], skip_special_tokens=True)
                if chunk.strip():
                    result = self.sentiment_analyzer(chunk)[0]
                    results.append(result)

            # Aggregate results
            positive_scores = [r['score'] for r in results if r['label'] == 'POSITIVE']
            negative_scores = [r['score'] for r in results if r['label'] == 'NEGATIVE']
            avg_positive = np.mean(positive_scores) if positive_scores else 0
            avg_negative = np.mean(negative_scores) if negative_scores else 0
            overall_score = (avg_positive - avg_negative) / 2
            overall_label = 'POSITIVE' if overall_score > 0.1 else ('NEGATIVE' if overall_score < -0.1 else 'NEUTRAL')

            return {
                'sentiment_score': round(overall_score, 3),
                'sentiment_label': overall_label,
                'positive_ratio': round(len(positive_scores) / len(results), 3) if results else 0,
                'negative_ratio': round(len(negative_scores) / len(results), 3) if results else 0
            }
        except Exception as e:
            raise Exception(f"Sentiment analysis error: {str(e)}")
