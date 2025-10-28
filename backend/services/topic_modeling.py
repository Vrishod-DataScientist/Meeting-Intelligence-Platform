from bertopic import BERTopic
from sklearn.feature_extraction.text import CountVectorizer
import json

class TopicModelingService:
    def __init__(self):
        # Initialize BERTopic with custom settings
        self.topic_model = BERTopic(
            language="english",
            calculate_probabilities=False,
            verbose=False
        )
    
    def extract_topics(self, transcript: str, num_topics: int = 5) -> dict:
        """
        Extract main topics from the meeting transcript
        """
        try:
            # Split transcript into sentences for better topic modeling
            sentences = [s.strip() for s in transcript.split('.') if len(s.strip()) > 20]
            
            if len(sentences) < 3:
                return {
                    'topics': ['General Discussion'],
                    'topics_json': json.dumps([{'topic': 'General Discussion', 'keywords': []}])
                }
            
            # Fit and transform
            topics, probs = self.topic_model.fit_transform(sentences)
            
            # Get topic info
            topic_info = self.topic_model.get_topic_info()
            
            # Extract top topics
            top_topics = []
            for idx, row in topic_info.head(num_topics + 1).iterrows():
                if row['Topic'] != -1:  # Skip outlier topic
                    topic_words = self.topic_model.get_topic(row['Topic'])
                    if topic_words:
                        keywords = [word for word, _ in topic_words[:5]]
                        topic_name = self._generate_topic_name(keywords)
                        top_topics.append({
                            'topic': topic_name,
                            'keywords': keywords,
                            'count': row['Count']
                        })
            
            # Format topics for display
            topic_names = [t['topic'] for t in top_topics]
            
            return {
                'topics': topic_names,
                'topics_json': json.dumps(top_topics)
            }
        except Exception as e:
            # Fallback to simple keyword extraction
            return self._fallback_topics(transcript)
    
    def _generate_topic_name(self, keywords: list) -> str:
        """Generate a readable topic name from keywords"""
        if not keywords:
            return "General Discussion"
        return ' & '.join(keywords[:2]).title()
    
    def _fallback_topics(self, transcript: str) -> dict:
        """Simple keyword-based topic extraction as fallback"""
        common_words = {'meeting', 'discussion', 'team', 'project', 'work', 'need', 'will', 'can', 'should'}
        words = transcript.lower().split()
        word_freq = {}
        
        for word in words:
            if len(word) > 4 and word not in common_words:
                word_freq[word] = word_freq.get(word, 0) + 1
        
        top_words = sorted(word_freq.items(), key=lambda x: x[1], reverse=True)[:5]
        topics = [word.title() for word, _ in top_words]
        
        return {
            'topics': topics if topics else ['General Discussion'],
            'topics_json': json.dumps([{'topic': t, 'keywords': [t]} for t in topics])
        }
