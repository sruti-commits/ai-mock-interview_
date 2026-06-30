import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleStart = () => {
    setIsLoading(true);
    // Simple mock transition to login or dashboard
    setTimeout(() => {
      navigate('/login');
    }, 500);
  };

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="logo-container">
          <div className="logo-icon">AI</div>
          <span className="logo-text">MockInterview</span>
        </div>
        <div className="nav-links">
          <a href="#features" className="nav-link">Features</a>
          <a href="#how-it-works" className="nav-link">How it Works</a>
          <a href="#pricing" className="nav-link">Pricing</a>
        </div>
      </nav>

      <main>
        <section className="hero-section">
          <div className="glow-bg"></div>
          <div className="hero-badge">Powered by Gemini AI</div>
          <h1 className="hero-title">Master Your Next Interview</h1>
          <p className="hero-subtitle">
            Practice with an intelligent AI interviewer that adapts to your responses,
            provides real-time feedback, and helps you land your dream job.
          </p>
          <div className="cta-group">
            <button className="pulse-animation" onClick={handleStart}>
              {isLoading ? "Loading..." : "Start Free Mock Interview"}
            </button>
            <button className="btn-secondary">View Sample Report</button>
          </div>
        </section>

        <section className="demo-section glass-panel">
          <div className="demo-header">
            <div className="mac-btn mac-close"></div>
            <div className="mac-btn mac-min"></div>
            <div className="mac-btn mac-max"></div>
          </div>
          <div className="demo-content">
            <div className="chat-message chat-ai">
              <strong>AI Interviewer:</strong> Welcome! Let's start with a classic. Can you tell me about a time you had to overcome a significant technical challenge?
            </div>
            <div className="chat-message chat-user" style={{ animationDelay: '1s' }}>
              <strong>You:</strong> In my last project, we faced a major bottleneck with our database queries scaling up. I led the effort to implement a Redis caching layer...
            </div>
            <div className="chat-message chat-ai" style={{ animationDelay: '2s' }}>
              <strong>AI Feedback:</strong> Great start! You used the STAR method effectively. To improve, could you elaborate on the specific metrics you achieved after implementing the cache?
            </div>
          </div>
        </section>

        <section className="features-grid" id="features">
          <div className="feature-card glass-panel">
            <div className="feature-icon">🧠</div>
            <h3 className="feature-title">Dynamic Questioning</h3>
            <p className="feature-desc">Our AI doesn't just read from a script. It analyzes your answers and asks relevant follow-up questions to dig deeper into your experience.</p>
          </div>
          <div className="feature-card glass-panel">
            <div className="feature-icon">📊</div>
            <h3 className="feature-title">Actionable Feedback</h3>
            <p className="feature-desc">Get detailed scores on clarity, technical depth, and confidence, along with specific suggestions for improvement after every session.</p>
          </div>
          <div className="feature-card glass-panel">
            <div className="feature-icon">🎯</div>
            <h3 className="feature-title">Role-Specific Focus</h3>
            <p className="feature-desc">Whether you're a frontend dev, product manager, or data scientist, the AI tailors the interview to your specific industry and seniority level.</p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;
