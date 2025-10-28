import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import FileUpload from './components/FileUpload';
import MeetingDashboard from './components/MeetingDashboard';
import MeetingList from './components/MeetingList';
import SearchInterface from './components/SearchInterface';
import { Home, Upload, Search, List } from 'lucide-react';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex space-x-8">
                <Link to="/" className="flex items-center px-3 py-2 text-sm font-medium text-gray-900 hover:text-blue-600">
                  <Home className="w-5 h-5 mr-2" />
                  Home
                </Link>
                <Link to="/upload" className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600">
                  <Upload className="w-5 h-5 mr-2" />
                  Upload
                </Link>
                <Link to="/meetings" className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600">
                  <List className="w-5 h-5 mr-2" />
                  Meetings
                </Link>
                <Link to="/search" className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600">
                  <Search className="w-5 h-5 mr-2" />
                  Search
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/upload" element={<FileUpload />} />
            <Route path="/meetings" element={<MeetingList />} />
            <Route path="/meetings/:id" element={<MeetingDashboard />} />
            <Route path="/search" element={<SearchInterface />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

function HomePage() {
  return (
    <div className="text-center py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">
        AI Meeting Intelligence Platform
      </h1>
      <p className="text-xl text-gray-600 mb-8">
        Transform your meeting recordings into actionable insights
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <div className="bg-white p-6 rounded-lg shadow">
          <Upload className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Upload & Process</h3>
          <p className="text-gray-600">Upload meeting recordings and let AI analyze them</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <List className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Review Insights</h3>
          <p className="text-gray-600">Get summaries, action items, and sentiment analysis</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <Search className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Search & Discover</h3>
          <p className="text-gray-600">Find relevant meetings using semantic search</p>
        </div>
      </div>
    </div>
  );
}

export default App;
