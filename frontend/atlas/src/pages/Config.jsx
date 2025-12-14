import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, ArrowRight, BarChart, TrendingUp, PieChart, 
  Activity, Grid, BarChart2, Box, Check 
} from 'lucide-react';
import './Config.css';

const Config = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 1. GET DATA FROM PREVIOUS PAGE
  const { file_id, filename, columns } = location.state || {};
  
  // State
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [selectedGraphs, setSelectedGraphs] = useState([]);
  const [error, setError] = useState('');

  // 2. Initialize Columns
  // If no columns came from backend, use a fallback (or show error)
  const availableColumns = columns || ["No Data Found"];

  // Toggle Column Selection
  const toggleColumn = (col) => {
    if (selectedColumns.includes(col)) {
      setSelectedColumns(selectedColumns.filter(c => c !== col));
    } else {
      setSelectedColumns([...selectedColumns, col]);
    }
  };

  // Toggle Graph Selection
  const toggleGraph = (id) => {
    if (selectedGraphs.includes(id)) {
      setSelectedGraphs(selectedGraphs.filter(g => g !== id));
    } else {
      setSelectedGraphs([...selectedGraphs, id]);
    }
  };

  const graphOptions = [
    { id: 'bar', label: 'Bar Chart', icon: <BarChart size={24} /> },
    { id: 'line', label: 'Line Chart', icon: <TrendingUp size={24} /> },
    { id: 'scatter', label: 'Scatter Plot', icon: <Activity size={24} /> },
    { id: 'pie', label: 'Pie Chart', icon: <PieChart size={24} /> },
    { id: 'heatmap', label: 'Heatmap', icon: <Grid size={24} /> },
    { id: 'histogram', label: 'Histogram', icon: <BarChart2 size={24} /> },
  ];

  const handleGenerate = () => {
    if (selectedColumns.length < 2) {
      setError("Please select at least 2 columns for analysis.");
      return;
    }
    if (selectedGraphs.length === 0) {
      setError("Please select at least one graph type.");
      return;
    }

    // Navigate to the AI Dashboard with ALL settings
    // We haven't built 'AiDashboard.jsx' yet, but this is how we pass data
    navigate('/ai-dashboard', { 
      state: { 
        file_id, 
        filename, 
        selected_columns: selectedColumns, 
        graph_types: selectedGraphs 
      } 
    });
  };

  return (
    <div className="config-page">
      <div className="config-header">
        <button onClick={() => navigate('/upload')} className="back-btn">
          <ArrowLeft size={18} /> Back
        </button>
        <div className="step-indicator">Step 2 of 3: Configuration</div>
      </div>

      <div className="config-container">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="config-card"
        >
          <h1>Configure Analysis</h1>
          <p className="config-sub">Select variables and visualization styles for <strong>{filename || "your file"}</strong>.</p>

          {/* SECTION 1: COLUMN SELECTION (MULTI-SELECT) */}
          <div className="section-block">
            <label className="section-label">Select Columns to Analyze ({selectedColumns.length})</label>
            <div className="columns-grid">
              {availableColumns.map((col) => (
                <div 
                  key={col} 
                  className={`column-chip ${selectedColumns.includes(col) ? 'active' : ''}`}
                  onClick={() => toggleColumn(col)}
                >
                  {col}
                  {selectedColumns.includes(col) && <Check size={14} className="check-icon" />}
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 2: GRAPH SELECTION (MULTI-SELECT) */}
          <div className="section-block">
            <label className="section-label">Select Visualization Types ({selectedGraphs.length})</label>
            <div className="graph-options-grid">
              {graphOptions.map((option) => (
                <div 
                  key={option.id}
                  className={`graph-option ${selectedGraphs.includes(option.id) ? 'active' : ''}`}
                  onClick={() => toggleGraph(option.id)}
                >
                  <div className="icon-box">{option.icon}</div>
                  <span>{option.label}</span>
                  {selectedGraphs.includes(option.id) && <div className="check-badge"><Check size={12}/></div>}
                </div>
              ))}
            </div>
          </div>

          {/* ERROR MESSAGE */}
          {error && <p className="error-text">{error}</p>}

          {/* GENERATE BUTTON */}
          <button 
            className="generate-btn"
            onClick={handleGenerate}
          >
            Generate Dashboard <ArrowRight size={18} />
          </button>

        </motion.div>
      </div>
    </div>
  );
};

export default Config;