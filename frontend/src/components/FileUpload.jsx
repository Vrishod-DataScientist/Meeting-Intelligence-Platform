import React, { useState } from 'react';
import axios from 'axios';
import { Upload, FileAudio, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8000/api';

function FileUpload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      setSuccess(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setError('');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    try {
      setUploading(true);
      setError('');

      // Upload file
      const formData = new FormData();
      formData.append('file', file);

      const uploadResponse = await axios.post(`${API_URL}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const meetingId = uploadResponse.data.id;

      // Process meeting
      setUploading(false);
      setProcessing(true);

      await axios.post(`${API_URL}/process/${meetingId}`);

      setProcessing(false);
      setSuccess(true);

      // Redirect to meeting details after 2 seconds
      setTimeout(() => {
        navigate(`/meetings/${meetingId}`);
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed');
      setUploading(false);
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold mb-6">Upload Meeting Recording</h2>

        {/* Drop Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors cursor-pointer"
        >
          <input
            type="file"
            onChange={handleFileChange}
            accept=".mp4,.wav,.mp3,.avi,.mov,.mkv,.m4a"
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-lg text-gray-700 mb-2">
              Drop your file here or click to browse
            </p>
            <p className="text-sm text-gray-500">
              Supported formats: MP4, WAV, MP3, AVI, MOV, MKV, M4A
            </p>
          </label>
        </div>

        {/* Selected File */}
        {file && (
          <div className="mt-6 flex items-center justify-between bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center">
              <FileAudio className="w-6 h-6 text-blue-600 mr-3" />
              <div>
                <p className="font-medium text-gray-900">{file.name}</p>
                <p className="text-sm text-gray-500">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={() => setFile(null)}
              className="text-red-600 hover:text-red-800"
            >
              Remove
            </button>
          </div>
        )}

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={!file || uploading || processing}
          className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {uploading && (
            <>
              <Loader className="w-5 h-5 mr-2 animate-spin" />
              Uploading...
            </>
          )}
          {processing && (
            <>
              <Loader className="w-5 h-5 mr-2 animate-spin" />
              Processing (this may take a few minutes)...
            </>
          )}
          {!uploading && !processing && 'Upload and Process'}
        </button>

        {/* Status Messages */}
        {error && (
          <div className="mt-4 flex items-center text-red-600 bg-red-50 p-4 rounded-lg">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
        )}

        {success && (
          <div className="mt-4 flex items-center text-green-600 bg-green-50 p-4 rounded-lg">
            <CheckCircle className="w-5 h-5 mr-2" />
            Processing complete! Redirecting...
          </div>
        )}
      </div>
    </div>
  );
}

export default FileUpload;
