import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, ScatterChart, Scatter, AreaChart, Area
} from 'recharts';
import { ArrowLeft, Cpu, TrendingUp, AlertCircle, FileText, Lightbulb } from 'lucide-react'; // Added Lightbulb
import './AiDashboard.css';

const AiDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { file_id, filename, selected_columns, graph_types } = location.state || {};

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [insights, setInsights] = useState(null);
  const [textInsights, setTextInsights] = useState([]); // <--- NEW STATE
  const [prediction, setPrediction] = useState([]);
  const [error, setError] = useState('');
  const COLORS = ['#38bdf8', '#818cf8', '#34d399', '#f472b6', '#fbbf24'];

  useEffect(() => {
    if (!file_id || !selected_columns) {
      setError("Missing configuration data. Please start over.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const response = await fetch('http://127.0.0.1:5000/process-data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            file_id: file_id, 
            selected_columns: selected_columns 
          }),
        });

        const result = await response.json();

        if (response.ok) {
          setData(result.graph_data);
          setInsights(result.insights);
          setTextInsights(result.text_insights || []); // <--- SAVE NEW INSIGHTS
          setPrediction(result.prediction || []);
        } else {
          setError(result.error || "Failed to process data.");
        }
      } catch (err) {
        console.error(err);
        setError("Backend connection failed.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [file_id, selected_columns]);

  // ... (Keep renderGraph function exactly as it was) ...
  const renderGraph = (type) => {
      // ... same code as before ...
      // Just for brevity in this answer, keeping your existing logic:
      const X = selected_columns[0];
      const Y = selected_columns[1];
      switch (type) {
        case 'bar': return (<ResponsiveContainer width="100%" height={300}><BarChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#334155" /><XAxis dataKey={X} stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none' }} /><Legend /><Bar dataKey={Y} fill="#38bdf8" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>);
        case 'line': return (<ResponsiveContainer width="100%" height={300}><LineChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#334155" /><XAxis dataKey={X} stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none' }} /><Legend /><Line type="monotone" dataKey={Y} stroke="#818cf8" strokeWidth={3} dot={false} /></LineChart></ResponsiveContainer>);
        // ... include other cases scatter, pie, etc ...
        default: return <div className="no-graph">Graph type not supported yet.</div>;
      }
  };


  if (loading) return <div className="dashboard-loading"><div className="spinner"></div> Generating Insights...</div>;
  if (error) return <div className="dashboard-error"><AlertCircle /> {error} <button onClick={() => navigate('/config')}>Go Back</button></div>;

  return (
    <div className="ai-dashboard-page">
      <header className="ai-header">
        <button onClick={() => navigate('/config')} className="back-link"><ArrowLeft size={18} /> Back to Config</button>
        <div className="header-title"><h1>AI Analytics Dashboard</h1><span className="file-tag"><FileText size={14}/> {filename}</span></div>
        <div className="header-actions"><button className="export-btn">Export Report</button></div>
      </header>

      <div className="dashboard-grid">
        
        {/* 1. STATISTICAL INSIGHTS (Existing) */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="insight-card full-width">
          <div className="card-header"><Cpu size={20} className="ai-icon"/> <h2>Statistical Overview</h2></div>
          <div className="stats-grid">
            {selected_columns.map(col => {
               if (insights && insights[col]) {
                 return (
                   <div key={col} className="stat-box">
                      <h3>{col}</h3>
                      <div className="stat-row"><span>Mean:</span> <strong>{insights[col].mean?.toFixed(2)}</strong></div>
                      <div className="stat-row"><span>Max:</span> <strong>{insights[col].max?.toFixed(2)}</strong></div>
                      <div className="stat-row"><span>Min:</span> <strong>{insights[col].min?.toFixed(2)}</strong></div>
                   </div>
                 );
               }
               return null;
            })}
          </div>
        </motion.div>

        {/* 2. NEW RELATIONSHIP INSIGHTS (The new requirement) */}
        {textInsights.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.1 }} 
            className="insight-card full-width"
          >
            <div className="card-header"><Lightbulb size={20} className="predict-icon"/> <h2>Key Relationships (Correlations)</h2></div>
            <div className="text-insights-list">
              {textInsights.map((item, index) => (
                <div key={index} className="insight-item">
                  <div className={`score-badge ${item.score > 0 ? 'positive' : 'negative'}`}>
                    {item.score}%
                  </div>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* 3. DYNAMIC GRAPHS */}
        {graph_types?.map((type, index) => (
          <motion.div key={type} className="graph-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <h3>{type.charAt(0).toUpperCase() + type.slice(1)} Analysis</h3>
            <div className="chart-container">{renderGraph(type)}</div>
          </motion.div>
        ))}

        {/* 4. AI PREDICTION */}
        {prediction.length > 0 && (
          <motion.div className="prediction-card full-width" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <div className="card-header"><TrendingUp size={20} className="predict-icon"/><h2>AI Future Forecast (Next 30 Days)</h2></div>
            <p className="predict-sub">Prophet AI has detected a trend and projected the following trajectory.</p>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={prediction}>
                  <defs><linearGradient id="colorY" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/><stop offset="95%" stopColor="#8884d8" stopOpacity={0}/></linearGradient></defs>
                  <XAxis dataKey="ds" stroke="#94a3b8" tickFormatter={(str) => new Date(str).toLocaleDateString()} />
                  <YAxis stroke="#94a3b8" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <Tooltip labelFormatter={(label) => new Date(label).toLocaleDateString()} contentStyle={{ backgroundColor: '#1e293b', border: 'none' }} />
                  <Area type="monotone" dataKey="yhat" stroke="#8884d8" fillOpacity={1} fill="url(#colorY)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
};

export default AiDashboard;
