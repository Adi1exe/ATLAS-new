import React from 'react';
import { motion } from 'framer-motion';

const HeroGraph = () => {
  // Animation config
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { delay: i * 0.5, type: "spring", duration: 2, bounce: 0 },
        opacity: { delay: i * 0.5, duration: 0.01 }
      }
    })
  };

  return (
    <div className="graph-container">
      <svg viewBox="0 0 600 300" className="hero-svg">
        {/* Gradients */}
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* 1. Grid Lines (Subtle Background) */}
        {[50, 100, 150, 200, 250].map((y, i) => (
            <line key={i} x1="0" y1={y} x2="600" y2={y} stroke="var(--border)" strokeWidth="1" />
        ))}

        {/* 2. The Area Fill (Glow) */}
        <motion.path
          d="M 50 200 Q 150 100 250 150 T 450 100 V 300 H 50 Z"
          fill="url(#gradient)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2 }}
        />

        {/* 3. The "History" Line (Solid) */}
        <motion.path
          d="M 50 200 Q 150 100 250 150 T 450 100"
          fill="transparent"
          stroke="var(--accent)"
          strokeWidth="4"
          strokeLinecap="round"
          variants={draw}
          initial="hidden"
          animate="visible"
          custom={0}
        />

        {/* 4. The "Prediction" Line (Dashed & Future) */}
        <motion.path
          d="M 450 100 Q 500 50 550 80"
          fill="transparent"
          stroke="var(--text-secondary)"
          strokeWidth="4"
          strokeDasharray="10 10" // Makes it dotted
          strokeLinecap="round"
          variants={draw}
          initial="hidden"
          animate="visible"
          custom={1.5} // Delays animation until history line is done
        />

        {/* 5. Floating Data Points */}
        <motion.circle cx="50" cy="200" r="6" fill="var(--bg-primary)" stroke="var(--accent)" strokeWidth="3" initial={{scale:0}} animate={{scale:1}} transition={{delay: 0.2}} />
        <motion.circle cx="250" cy="150" r="6" fill="var(--bg-primary)" stroke="var(--accent)" strokeWidth="3" initial={{scale:0}} animate={{scale:1}} transition={{delay: 1.0}} />
        <motion.circle cx="450" cy="100" r="8" fill="var(--accent)" stroke="white" strokeWidth="0" initial={{scale:0}} animate={{scale:1}} transition={{delay: 1.8}} >
            <animate attributeName="r" values="6;10;6" dur="2s" repeatCount="indefinite" />
        </motion.circle>
        
        {/* Label for AI Prediction */}
        <text x="480" y="60" fill="var(--text-secondary)" fontSize="14" fontFamily="Space Grotesk" fontWeight="bold">
            AI FORECAST
        </text>
      </svg>
    </div>
  );
};

export default HeroGraph;