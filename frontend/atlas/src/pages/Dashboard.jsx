import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Plus, 
  History, 
  LogOut, 
  User, 
  Sun, 
  Moon, 
  BarChart2, 
  FileText,
  ArrowRight // Added this back in case you missed the sub-component
} from 'lucide-react';
import { auth } from '../firebase'; 
import { signOut, onAuthStateChanged } from "firebase/auth";
import './Dashboard.css'; // <--- UPDATED IMPORT

const Dashboard = () => { // <--- UPDATED COMPONENT NAME
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  // ... (Rest of the logic remains the same) ...

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        if (currentUser.emailVerified) {
          setUser(currentUser);
        } else {
          alert("Please verify your email first.");
          signOut(auth);
          navigate('/');
        }
      } else {
        navigate('/');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate, theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const recentProjects = [
    { id: 1, title: "Sales Forecast Q3", date: "2 days ago", type: "Regression" },
    { id: 2, title: "Customer Churn", date: "5 days ago", type: "Classification" },
    { id: 3, title: "Inventory Levels", date: "1 week ago", type: "Time Series" },
  ];

  if (loading) return <div className="loading-screen">Loading ATLAS...</div>;

  return (
    <div className="dashboard-page"> {/* <--- UPDATED CLASS NAME */}
      
      {/* --- TOP NAVIGATION --- */}
      <nav className="dashboard-nav"> {/* <--- UPDATED CLASS NAME */}
        <div className="nav-logo">ATLAS_</div>
        <div className="nav-actions">
          <div className="user-info">
            <User size={18} />
            <span>{user?.email?.split('@')[0]}</span>
          </div>
          <button onClick={toggleTheme} className="icon-btn" title="Toggle Theme">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={handleLogout} className="icon-btn logout-btn" title="Logout">
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      {/* --- MAIN CONTENT --- */}
      <div className="dashboard-content"> {/* <--- UPDATED CLASS NAME */}
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="welcome-header"
        >
          <h1>Welcome back.</h1>
          <p>Ready to uncover new insights from your data?</p>
        </motion.div>

        <div className="action-grid">
          {/* NEW PROJECT CARD */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="action-card new-project"
            onClick={() => navigate('/upload')}
          >
            <div className="card-icon-bg">
              <Plus size={40} />
            </div>
            <h2>New Analysis</h2>
            <p>Upload a new dataset (CSV/Excel) and start a fresh visualization project.</p>
            <button className="card-btn">Start Now <ArrowRight size={16} /></button>
          </motion.div>

          {/* HISTORY CARD */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="action-card history-card"
          >
            <div className="history-header">
              <div className="card-title">
                <History size={24} />
                <h2>Recent Work</h2>
              </div>
              <button className="view-all-btn">View All</button>
            </div>
            
            <div className="project-list">
              {recentProjects.map((project) => (
                <div key={project.id} className="project-item">
                  <div className="project-icon">
                    <BarChart2 size={18} />
                  </div>
                  <div className="project-info">
                    <h4>{project.title}</h4>
                    <span>{project.type} • {project.date}</span>
                  </div>
                  <button className="open-project-btn"><ArrowRight size={14} /></button>
                </div>
              ))}
              
              <div className="project-item new-placeholder">
                 <div className="project-icon dashed">
                    <FileText size={18} />
                 </div>
                 <div className="project-info">
                    <h4>Empty Slot</h4>
                    <span>Start a new project...</span>
                 </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;