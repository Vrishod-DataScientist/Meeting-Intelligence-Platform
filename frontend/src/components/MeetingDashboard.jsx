import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import KnowledgeGraph from './KnowledgeGraph';
import { FileText, TrendingUp, TrendingDown, Minus, CheckSquare, Tag } from 'lucide-react';

const API_URL = 'http://localhost:8000/api';

function MeetingDashboard() {
  const { id } = useParams();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeeting();
    // eslint-disable-next-line
  }, [id]);

  const fetchMeeting = async () => {
    try {
      const response = await axios.get(`${API_URL}/meetings/${id}`);
      setMeeting(response.data);
    } catch (error) {
      console.error('Error fetching meeting:', error);
    } finally {
      setLoading(false);
    }
  };

  // Parse knowledge graph topics
  const topicsArray =
    meeting && meeting.topics
      ? (() => {
          try {
            return JSON.parse(meeting.topics);
          } catch (e) {
            return [];
          }
        })()
      : [];

  if (loading) {
    return <div className="text-center py-12">Loading meeting details...</div>;
  }

  if (!meeting) {
    return <div className="text-center py-12">Meeting not found</div>;
  }

  // Helper functions for sentiment
  const getSentimentIcon = (label) => {
    if (label === 'POSITIVE') return <TrendingUp className="w-6 h-6 text-green-600" />;
    if (label === 'NEGATIVE') return <TrendingDown className="w-6 h-6 text-red-600" />;
    return <Minus className="w-6 h-6 text-gray-600" />;
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold mb-2">{meeting.filename}</h1>
        <p className="text-gray-600">
          {new Date(meeting.created_at).toLocaleDateString()} at{' '}
          {new Date(meeting.created_at).toLocaleTimeString()}
        </p>
      </div>
      
      {/* Knowledge Graph */}
      <KnowledgeGraph topics={topicsArray} />

      {/* Sentiment Card */}
      {meeting.sentiment_label && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold mb-0">Meeting Sentiment</h2>
            {getSentimentIcon(meeting.sentiment_label)}
            <span className="text-xl font-bold">{meeting.sentiment_label}</span>
            <span className="text-gray-600">
              (Score: {meeting.sentiment_score?.toFixed(2)})
            </span>
          </div>
        </div>
      )}

      {/* Topics List */}
      {topicsArray.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <Tag className="w-6 h-6 mr-2" />
            Key Topics & Keywords
          </h2>
          <div className="flex flex-wrap gap-2">
            {topicsArray.map((topic, idx) => (
              <div key={idx} className="px-4 py-2 bg-blue-50 text-blue-900 rounded-lg">
                <span className="font-medium">{topic.topic}</span>
                {topic.keywords && (
                  <span className="ml-2 text-xs text-blue-700">
                    ({topic.keywords.slice(0, 3).join(', ')})
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      {meeting.summary && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <FileText className="w-6 h-6 mr-2" />
            Meeting Summary
          </h2>
          <div className="prose max-w-none whitespace-pre-wrap text-gray-700">{meeting.summary}</div>
        </div>
      )}

      {/* Action Items */}
      {meeting.action_items && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <CheckSquare className="w-6 h-6 mr-2" />
            Action Items
          </h2>
          <div className="prose max-w-none whitespace-pre-wrap text-gray-700">{meeting.action_items}</div>
        </div>
      )}

      {/* Full Transcript */}
      {meeting.transcript && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Full Transcript</h2>
          <div className="bg-gray-50 p-4 rounded border max-h-96 overflow-y-auto">
            <p className="whitespace-pre-wrap text-sm text-gray-700">
              {meeting.transcript}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default MeetingDashboard;
