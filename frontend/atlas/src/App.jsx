import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import { Upload as Uploadicon } from 'lucide-react';
import Upload from './pages/Upload';
import Config from './pages/Config';
import AiDashboard from './pages/AIDashboard';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/config" element={<Config />} />
          <Route path="/ai-dashboard" element={<AiDashboard />} />
          
        </Routes>
      </div>
    </Router>
  );
}

export default App;