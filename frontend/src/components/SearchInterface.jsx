import React, { useState } from 'react';
import axios from 'axios';
import { Search, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const API_URL = 'http://localhost:8000/api';

function SearchInterface() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      setSearching(true);
      const response = await axios.post(`${API_URL}/search`, {
        query: query,
        top_k: 10
      });
      setResults(response.data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-2xl font-bold mb-4">Search Meetings</h2>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for topics, decisions, or keywords..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {searching ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">
            Found {results.length} result{results.length !== 1 ? 's' : ''}
          </h3>
          {results.map((result) => (
            <Link
              key={result.meeting_id}
              to={`/meetings/${result.meeting_id}`}
              className="block bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="text-lg font-semibold flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-blue-600" />
                  {result.filename}
                </h4>
                <span className="text-sm text-gray-600">
                  Relevance: {(result.score * 100).toFixed(0)}%
                </span>
              </div>
              <p className="text-gray-700 text-sm line-clamp-3">
                {result.snippet}
              </p>
            </Link>
          ))}
        </div>
      )}

      {results.length === 0 && query && !searching && (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No results found for "{query}"</p>
        </div>
      )}
    </div>
  );
}

export default SearchInterface;
