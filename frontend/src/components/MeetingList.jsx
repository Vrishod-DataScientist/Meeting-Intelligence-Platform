import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FileText, Calendar, TrendingUp, TrendingDown, Minus, Trash2 } from 'lucide-react';

const API_URL = 'http://localhost:8000/api';

function MeetingList() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const response = await axios.get(`${API_URL}/meetings`);
      setMeetings(response.data);
    } catch (error) {
      console.error('Error fetching meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this meeting?')) {
      try {
        await axios.delete(`${API_URL}/meetings/${id}`);
        fetchMeetings();
      } catch (error) {
        console.error('Error deleting meeting:', error);
      }
    }
  };

  const getSentimentIcon = (label) => {
    if (label === 'POSITIVE') return <TrendingUp className="w-5 h-5 text-green-600" />;
    if (label === 'NEGATIVE') return <TrendingDown className="w-5 h-5 text-red-600" />;
    return <Minus className="w-5 h-5 text-gray-600" />;
  };

  const getSentimentColor = (label) => {
    if (label === 'POSITIVE') return 'bg-green-100 text-green-800';
    if (label === 'NEGATIVE') return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="text-center py-12">Loading meetings...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">All Meetings</h2>
        <Link
          to="/upload"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Upload New Meeting
        </Link>
      </div>

      <div className="grid gap-4">
        {meetings.map((meeting) => (
          <div key={meeting.id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <Link to={`/meetings/${meeting.id}`} className="hover:text-blue-600">
                  <h3 className="text-lg font-semibold mb-2 flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    {meeting.filename}
                  </h3>
                </Link>

                <div className="flex items-center text-sm text-gray-600 mb-3">
                  <Calendar className="w-4 h-4 mr-1" />
                  {new Date(meeting.created_at).toLocaleDateString()} at{' '}
                  {new Date(meeting.created_at).toLocaleTimeString()}
                </div>

                {meeting.sentiment_label && (
                  <div className="flex items-center gap-2 mb-3">
                    {getSentimentIcon(meeting.sentiment_label)}
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSentimentColor(meeting.sentiment_label)}`}>
                      {meeting.sentiment_label}
                    </span>
                  </div>
                )}

                {meeting.topics && (
                  <div className="flex flex-wrap gap-2">
                    {JSON.parse(meeting.topics).slice(0, 3).map((topic, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
                      >
                        {topic.topic}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => handleDelete(meeting.id)}
                className="text-red-600 hover:text-red-800 ml-4"
                title="Delete meeting"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}

        {meetings.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No meetings yet. Upload your first meeting to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MeetingList;
