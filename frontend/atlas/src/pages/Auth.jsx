import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, Lock, User, ArrowLeft, Sun, Moon, CheckCircle } from 'lucide-react';
import { auth, googleProvider, githubProvider } from '../firebase'; // Import your firebase config
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  sendEmailVerification, 
  signOut 
} from "firebase/auth";
import './Auth.css';

const Auth = () => {
  const navigate = useNavigate();
  const [view, setView] = useState('login'); // 'login', 'signup', 'verify'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Theme State
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  // --- 1. HANDLE GOOGLE LOGIN ---
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      await signInWithPopup(auth, googleProvider);
      // Google users are automatically verified
      navigate('/dashboard'); 
    } catch (err) {
      setError("Google Sign-In failed. Try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- HANDLE GITHUB LOGIN ---
const handleGithubLogin = async () => {
  try {
    setLoading(true);
    await signInWithPopup(auth, githubProvider);
    // GitHub users are automatically verified
    navigate('/dashboard'); 
  } catch (err) {
    // Handle "Account exists with different credential" error
    if (err.code === 'auth/account-exists-with-different-credential') {
      setError("An account already exists with the same email address but different sign-in credentials.");
    } else {
      setError("GitHub Sign-In failed. Try again.");
      console.error(err);
    }
  } finally {
    setLoading(false);
  }
};

  // --- 2. HANDLE FORM SUBMIT (Login & Signup) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (view === 'signup') {
        // --- SIGN UP LOGIC ---
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Passwords do not match.");
        }
        
        // Create user in Firebase
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        
        // Send Verification Email
        await sendEmailVerification(userCredential.user);
        
        // Sign out immediately so they can't access dashboard until verified
        await signOut(auth);

        // Move to verification view
        setView('verify');

      } else {
        // --- LOGIN LOGIC ---
        const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;

        // Check if email is verified
        if (!user.emailVerified) {
             // Optional: Resend verification if needed
             // await sendEmailVerification(user); 
             throw new Error("Please verify your email before logging in. Check your inbox.");
        }

        // Success
        navigate('/dashboard');
      }
    } catch (err) {
      // Clean up Firebase error messages
      let msg = err.message;
      if (msg.includes("auth/user-not-found")) msg = "No account found with this email.";
      if (msg.includes("auth/wrong-password")) msg = "Incorrect password.";
      if (msg.includes("auth/email-already-in-use")) msg = "Email is already registered.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // --- 3. CHECK VERIFICATION STATUS ---
  // User clicks this button after checking their email
  const handleVerificationCheck = async () => {
    try {
        setLoading(true);
        // We try to login again to see if status changed
        const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        
        if (userCredential.user.emailVerified) {
            navigate('/home');
        } else {
            setError("Email not verified yet. Please check your inbox and click the link.");
        }
    } catch (err) {
        setError("Please ensure your password is correct to verify status.");
    } finally {
        setLoading(false);
    }
  };

  const fadeUp = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, x: 20, transition: { duration: 0.3 } }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual-side">
        <div className="auth-glow"></div>
        <motion.div 
            key={view} 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ duration: 0.5 }}
            className="visual-content"
        >
            <h1 className="visual-title">
                {view === 'login' ? 'WELCOME BACK.' : 'START HERE.'}
            </h1>
            <p className="visual-desc">
                {view === 'login' 
                    ? 'Continue your predictive analysis journey.' 
                    : 'Join ATLAS and see the future of your data.'}
            </p>
        </motion.div>
      </div>

      <div className="auth-form-side">
        <div className="form-container">
            
            <div className="form-header">
                <button onClick={() => navigate('/')} className="back-link">
                    <ArrowLeft size={18} /> Back
                </button>
                <div className="header-right">
                    <button onClick={toggleTheme} className="theme-btn">
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                    <div className="auth-logo">ATLAS_</div>
                </div>
            </div>

            {view !== 'verify' && (
                <div className="auth-tabs">
                    <button 
                        className={`tab-btn ${view === 'login' ? 'active' : ''}`}
                        onClick={() => { setView('login'); setError(''); }}
                    >
                        Login
                    </button>
                    <button 
                        className={`tab-btn ${view === 'signup' ? 'active' : ''}`}
                        onClick={() => { setView('signup'); setError(''); }}
                    >
                        Sign Up
                    </button>
                </div>
            )}

            {/* FORM AREA */}
            <form onSubmit={view === 'verify' ? (e) => e.preventDefault() : handleSubmit} className="main-form">
                <AnimatePresence mode="wait">
                    
                    {/* --- VERIFICATION VIEW --- */}
                    {view === 'verify' && (
                        <motion.div key="verify" variants={fadeUp} initial="hidden" animate="visible" exit="exit">
                            <div className="verify-box">
                                <div className="icon-circle"><Mail size={24} /></div>
                                <h2>Verify your Email</h2>
                                <p>We've sent a verification link to <strong>{formData.email}</strong>.</p>
                                <p className="sub-text">Click the link in your email, then click the button below.</p>
                                
                                <button 
                                    type="button" 
                                    onClick={handleVerificationCheck} 
                                    className="submit-btn"
                                    disabled={loading}
                                >
                                    {loading ? <div className="spinner"></div> : 'I have Verified'}
                                    {!loading && <CheckCircle size={20} />}
                                </button>
                                
                                {error && <p className="error-msg" style={{marginTop: '15px'}}>{error}</p>}
                                
                                <button 
                                    type="button" 
                                    className="text-btn" 
                                    onClick={() => setView('login')}
                                >
                                    Back to Login
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* --- LOGIN / SIGNUP FIELDS --- */}
                    {view !== 'verify' && (
                        <motion.div key={view} variants={fadeUp} initial="hidden" animate="visible" exit="exit">
                            {view === 'signup' && (
                                <div className="input-group">
                                    <label>Full Name</label>
                                    <div className="input-wrapper">
                                        <User size={18} className="field-icon" />
                                        <input 
                                            type="text" 
                                            name="name"
                                            placeholder="John Doe" 
                                            value={formData.name}
                                            onChange={handleChange}
                                            required 
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="input-group">
                                <label>Email Address</label>
                                <div className="input-wrapper">
                                    <Mail size={18} className="field-icon" />
                                    <input 
                                        type="email" 
                                        name="email"
                                        placeholder="name@example.com" 
                                        value={formData.email}
                                        onChange={handleChange}
                                        required 
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label>Password</label>
                                <div className="input-wrapper">
                                    <Lock size={18} className="field-icon" />
                                    <input 
                                        type="password" 
                                        name="password"
                                        placeholder="••••••••" 
                                        value={formData.password}
                                        onChange={handleChange}
                                        required 
                                    />
                                </div>
                            </div>

                            {view === 'signup' && (
                                <div className="input-group">
                                    <label>Confirm Password</label>
                                    <div className="input-wrapper">
                                        <Lock size={18} className="field-icon" />
                                        <input 
                                            type="password" 
                                            name="confirmPassword"
                                            placeholder="••••••••" 
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            required 
                                        />
                                    </div>
                                </div>
                            )}
                            
                            {error && <p className="error-msg">{error}</p>}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Submit Button (Only show on Login/Signup view) */}
                {view !== 'verify' && (
                    <button type="submit" className="submit-btn" disabled={loading}>
                        {loading ? <div className="spinner"></div> : 'Continue'}
                        {!loading && <ArrowRight size={20} />}
                    </button>
                )}
            </form>

            {/* FOOTER / SOCIALS */}
            {view !== 'verify' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="auth-footer">
                    <div className="divider"><span>Or continue with</span></div>
                    <div className="social-row">
                        <button type="button" onClick={handleGoogleLogin} className="social-btn">
                            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="G" width="20" />
                            Google
                        </button>
                        <button type="button" className="social-btn" onClick={handleGithubLogin}>
                            <Lock size={20} /> 
                            GitHub
                        </button>
                    </div>
                </motion.div>
            )}

        </div>
      </div>
    </div>
  );
};

export default Auth;