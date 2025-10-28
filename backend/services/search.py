import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
import json

class SearchService:
    def __init__(self):
        # Initialize ChromaDB
        # self.client = chromadb.Client(Settings(
        #     chroma_db_impl="duckdb+parquet",
        #     persist_directory="./chroma_db"
        # ))
        self.client = chromadb.PersistentClient(path="./chroma_db")
        
        # Get or create collection
        self.collection = self.client.get_or_create_collection(
            name="meeting_transcripts",
            metadata={"hnsw:space": "cosine"}
        )
        
        # Initialize sentence transformer for embeddings
        self.encoder = SentenceTransformer('all-MiniLM-L6-v2')
    
    def index_meeting(self, meeting_id: int, filename: str, transcript: str, summary: str):
        """Add meeting to search index"""
        try:
            # Create document from transcript and summary
            document = f"{filename}\n\n{summary}\n\n{transcript}"
            
            # Generate embedding
            embedding = self.encoder.encode(document).tolist()
            
            # Add to ChromaDB
            self.collection.add(
                documents=[document],
                embeddings=[embedding],
                ids=[str(meeting_id)],
                metadatas=[{"meeting_id": meeting_id, "filename": filename}]
            )
        except Exception as e:
            raise Exception(f"Indexing error: {str(e)}")
    
    def search(self, query: str, top_k: int = 5) -> list:
        """Search for meetings matching the query"""
        try:
            # Generate query embedding
            query_embedding = self.encoder.encode(query).tolist()
            
            # Search in ChromaDB
            results = self.collection.query(
                query_embeddings=[query_embedding],
                n_results=top_k
            )
            
            # Format results
            search_results = []
            if results['ids'] and results['ids'][0]:
                for i, meeting_id in enumerate(results['ids'][0]):
                    search_results.append({
                        'meeting_id': int(meeting_id),
                        'filename': results['metadatas'][0][i]['filename'],
                        'snippet': results['documents'][0][i][:300] + '...',
                        'score': float(1 - results['distances'][0][i])  # Convert distance to similarity
                    })
            
            return search_results
        except Exception as e:
            raise Exception(f"Search error: {str(e)}")
