import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone'; // You'll need to install this
import { ArrowLeft, UploadCloud, FileSpreadsheet, X, ArrowRight, AlertCircle } from 'lucide-react';
import './Upload.css';

const Upload = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // 1. Handle File Drop
  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('');
    
    // Handle Rejections (Wrong file type)
    if (rejectedFiles.length > 0) {
      setError('Only .csv, .xlsx, or .xls files are allowed.');
      return;
    }

    // Handle Valid File
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      // Size Validation (e.g., 5MB limit)
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB.');
        return;
      }
      setFile(selectedFile);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    maxFiles: 1,
    multiple: false
  });

  // 2. Remove File
  const removeFile = () => {
    setFile(null);
    setError('');
  };

  // 3. Handle "Upload" Button Click
  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setError(''); // Clear previous errors

    // 1. Prepare the file for sending
    const formData = new FormData();
    formData.append('file', file);

    try {
        // 2. Send to Python Backend
        // Make sure this URL matches your Flask port (usually 5000)
        const response = await fetch('http://127.0.0.1:5000/upload', {
            method: 'POST',
            body: formData,
        });

        // 3. Parse the JSON response
        const data = await response.json();

        if (response.ok) {
            // SUCCESS: Backend accepted the file
            // We navigate to Config and pass the filename and columns to it
            navigate('/config', { 
                state: { 
                    file_id: data.file_id, // We might need this for the database later
                    filename: data.filename, 
                    columns: data.columns 
                } 
            });
        } else {
            // SERVER ERROR: Backend rejected it (e.g., wrong format)
            setError(data.error || 'Upload failed on server.');
        }

    } catch (err) {
        // NETWORK ERROR: Backend is probably not running
        console.error("Upload Error:", err);
        setError('Could not connect to backend. Is "python app.py" running?');
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="upload-page">
      {/* Header */}
      <div className="upload-header">
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          <ArrowLeft size={20} /> Back
        </button>
        <div className="step-indicator">Step 1 of 3: Upload Data</div>
      </div>

      <div className="upload-container">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="upload-card"
        >
          <h1>Upload your Dataset</h1>
          <p className="upload-sub">Supported formats: CSV, Excel (.xlsx, .xls)</p>

          {/* DROP ZONE */}
          {!file ? (
            <div 
              {...getRootProps()} 
              className={`drop-zone ${isDragActive ? 'active' : ''} ${error ? 'error' : ''}`}
            >
              <input {...getInputProps()} />
              <div className="drop-content">
                <div className="icon-bg">
                  <UploadCloud size={40} />
                </div>
                {isDragActive ? (
                  <p>Drop the file here...</p>
                ) : (
                  <p>Drag & drop your file here, or <span className="browse-link">browse</span></p>
                )}
                <span className="file-limit">Max file size: 5MB</span>
              </div>
            </div>
          ) : (
            /* FILE PREVIEW CARD */
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="file-preview"
            >
              <div className="file-icon">
                <FileSpreadsheet size={28} />
              </div>
              <div className="file-info">
                <span className="file-name">{file.name}</span>
                <span className="file-size">{(file.size / 1024).toFixed(2)} KB</span>
              </div>
              <button onClick={removeFile} className="remove-btn">
                <X size={20} />
              </button>
            </motion.div>
          )}

          {/* ERROR MESSAGE */}
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="error-banner"
              >
                <AlertCircle size={18} />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ACTION BUTTONS */}
          <div className="upload-actions">
            <button 
              className="continue-btn" 
              disabled={!file || isUploading}
              onClick={handleUpload}
            >
              {isUploading ? 'Uploading...' : 'Continue'}
              {!isUploading && <ArrowRight size={18} />}
            </button>
          </div>

        </motion.div>
      </div>
    </div>
  );
};

export default Upload;