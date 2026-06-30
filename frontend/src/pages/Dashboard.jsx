import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import '../App.css';

function Dashboard() {
  const [role, setRole] = useState('Software Engineer');
  const [experienceLevel, setExperienceLevel] = useState('Mid-Level');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext);

  const roles = [
    'Software Engineer', 'Frontend Developer', 'Backend Developer',
    'Full Stack Developer', 'Data Scientist', 'Product Manager',
    'UX/UI Designer', 'DevOps Engineer'
  ];

  const levels = ['Entry-Level', 'Mid-Level', 'Senior', 'Lead', 'Manager'];

  const handleStartInterview = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://127.0.0.1:8000/api/interviews/start/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role, experience_level: experienceLevel }),
      });

      const data = await response.json();

      if (response.ok) {
        navigate(`/interview/${data.interview_id}`);
      } else {
        setError(data.error || 'Failed to start interview');
      }
    } catch (err) {
      setError('Network error. Make sure the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="navbar">
        <div className="logo-container">
          <div className="logo-icon">AI</div>
          <span className="logo-text">MockInterview</span>
        </div>
        <div className="nav-links">
          <button onClick={logout} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', padding: '0.5rem 1rem' }}>Logout</button>
        </div>
      </nav>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '2.5rem' }}>
          <h2 style={{ marginBottom: '1rem', color: '#fff' }}>Configure Your Mock Interview</h2>
          <p style={{ color: '#a0a0b0', marginBottom: '2rem' }}>
            Select the role and experience level you want to practice for. Our AI will generate tailored questions for your specific target.
          </p>

          {error && <div style={{ color: '#ff6b6b', backgroundColor: 'rgba(255, 107, 107, 0.1)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{error}</div>}

          <form onSubmit={handleStartInterview} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#e0e0e0', fontWeight: '500' }}>Target Role</label>
              <select 
                value={role} 
                onChange={(e) => setRole(e.target.value)}
                style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)', background: 'rgba(0, 0, 0, 0.3)', color: 'white', appearance: 'none', fontSize: '1rem' }}
              >
                {roles.map(r => <option key={r} value={r} style={{ background: '#1a1a2e' }}>{r}</option>)}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#e0e0e0', fontWeight: '500' }}>Experience Level</label>
              <select 
                value={experienceLevel} 
                onChange={(e) => setExperienceLevel(e.target.value)}
                style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)', background: 'rgba(0, 0, 0, 0.3)', color: 'white', appearance: 'none', fontSize: '1rem' }}
              >
                {levels.map(l => <option key={l} value={l} style={{ background: '#1a1a2e' }}>{l}</option>)}
              </select>
            </div>

            <button type="submit" disabled={isLoading} className="pulse-animation" style={{ marginTop: '1rem', padding: '1rem', fontSize: '1.1rem' }}>
              {isLoading ? 'Generating Questions...' : 'Start Interview'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
