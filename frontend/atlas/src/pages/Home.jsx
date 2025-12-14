import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, ArrowRight, Github, Linkedin, Twitter, Instagram } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Home.css';
import HeroGraph from '../components/HeroGraph';

const Home = () => {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  // Animation for scrolling text
  const sectionVariant = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  return (
    <div className="home-container">
      
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">ATLAS_</div>
        <div className="nav-actions">
            <button onClick={toggleTheme} className="icon-btn">
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={() => navigate('/auth')} className="btn-primary small">
                Join Now
            </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header className="hero">
    <div className="hero-glow"></div>

    <div className="hero-container">
        {/* Left Side: Text */}
        <motion.div 
            initial={{ opacity: 0, x: -50 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 1 }}
            className="hero-text-side"
        >
            <h1 className="hero-title">SEE THE <br/> FUTURE.</h1>
            <p className="hero-desc">
                Automated Tool for Leveraging Analytical Solutions. <br/>
                Don't just analyze history. Predict it.
            </p>
            <button onClick={() => navigate('/auth')} className="btn-primary large">
                Launch App <ArrowRight size={20} />
            </button>
        </motion.div>

        {/* Right Side: The Visual */}
        <motion.div 
            initial={{ opacity: 0, x: 50 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 1, delay: 0.5 }}
            className="hero-visual-side"
        >
            <HeroGraph />
        </motion.div>
    </div>
</header>

      {/* STORY SECTION (What, Why, How) */}
      <section className="story-section">
        
        <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariant}
            className="story-block"
        >
            <h2 className="story-heading">WHAT IS ATLAS?</h2>
            <p className="story-text">
                ATLAS is not just a dashboard. It is an intelligent data ingestion engine. 
                In a world drowning in CSVs and Excel sheets, ATLAS acts as your centralized command center. 
                We take raw, messy datasets and instantly transform them into beautiful, interactive visualizations 
                without writing a single line of code.
            </p>
        </motion.div>

        <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariant}
            className="story-block align-right"
        >
            <h2 className="story-heading">WHY DID WE BUILD IT?</h2>
            <p className="story-text">
                Because looking at the past is easy, but preparing for the future is hard. 
                Standard tools tell you what happened yesterday. ATLAS uses advanced statistical models 
                (ARIMA & Prophet) to tell you what might happen tomorrow. We built this to bridge the gap 
                between complex Data Science and simple Business Intelligence.
            </p>
        </motion.div>

        <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariant}
            className="story-block"
        >
            <h2 className="story-heading">HOW DOES IT WORK?</h2>
            <p className="story-text">
                Under the hood, ATLAS runs a powerful Python backend. When you upload data, we process it through 
                PostgreSQL and feed it into our Machine Learning pipeline. The frontend, built on React, 
                renders this complex math into simple, actionable lines on a graph. It is seamless, fast, and powerful.
            </p>
        </motion.div>

      </section>

      {/* TEAM SECTION */}
      <section className="team-section">
        <h2 className="section-title">THE MINDS BEHIND ATLAS</h2>
        <div className="team-grid">
            <TeamMember name="Mayur Chalke" role="Full Stack Developer" />
            <TeamMember name="Aditya Dolas" role="ML Engineer" />
            <TeamMember name="Prasad Nasikkar" role="Frontend Designer" />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <p>Powered by <span className="hindi-brand">'मानचित्र'</span></p>
      </footer>

    </div>
  );
};

// Team Member Component with Bubble Animation
const TeamMember = ({ name, role }) => (
    <div className="team-card">
        <div className="avatar-circle">{name[0]}</div>
        <h3>{name}</h3>
        <span className="role">{role}</span>
        
        {/* Floating Social Bubbles */}
        <div className="social-bubbles">
            <a href="#" className="bubble"><Github size={18} /></a>
            <a href="#" className="bubble"><Linkedin size={18} /></a>
            <a href="#" className="bubble"><Instagram size={18} /></a>
        </div>
    </div>
);

export default Home;