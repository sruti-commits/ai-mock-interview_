import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import '../App.css';

function Interview() {
  const { interviewId } = useParams();
  const [interview, setInterview] = useState(null);
  const [answer, setAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  useEffect(() => {
    fetchInterview();
  }, [interviewId]);

  const fetchInterview = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/interviews/${interviewId}/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (response.ok) {
        setInterview(data);
      } else {
        setError(data.error || 'Failed to load interview');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    
    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/interviews/${interviewId}/answer/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ answer }),
      });

      const data = await response.json();

      if (response.ok) {
        setFeedback(data.evaluation);
        if (data.status === 'completed') {
          setInterview(prev => ({ ...prev, status: 'completed' }));
        }
      } else {
        setError(data.error || 'Failed to submit answer');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    setAnswer('');
    setFeedback(null);
    fetchInterview(); // Refresh interview state to get next question
  };

  if (error) {
    return (
      <div className="app-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <h2 style={{ color: '#ff6b6b' }}>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/dashboard')} style={{ marginTop: '1rem' }}>Back to Dashboard</button>
        </div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="app-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="pulse-animation" style={{ padding: '2rem', borderRadius: '50%' }}>Loading...</div>
      </div>
    );
  }

  if (interview.status === 'completed' && !feedback) {
    return (
      <div className="app-container" style={{ minHeight: '100vh', padding: '2rem' }}>
        <nav className="navbar" style={{ marginBottom: '2rem' }}>
          <div className="logo-container">
            <div className="logo-icon">AI</div>
            <span className="logo-text">Interview Complete</span>
          </div>
          <button onClick={() => navigate('/dashboard')} className="btn-secondary">Back to Dashboard</button>
        </nav>
        <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem' }}>
          <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>Great Job!</h1>
          <p style={{ textAlign: 'center', color: '#a0a0b0', marginBottom: '3rem' }}>You have completed all questions for this {interview.role} mock interview.</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {interview.questions.map((q, i) => (
              <div key={q.id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <h3 style={{ color: '#e0e0e0', marginBottom: '1rem' }}>Q{i+1}: {q.question}</h3>
                <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(138, 43, 226, 0.1)', borderRadius: '8px', borderLeft: '3px solid #8a2be2' }}>
                  <strong style={{ color: '#b388ff', display: 'block', marginBottom: '0.5rem' }}>Your Answer:</strong>
                  <p style={{ color: '#e0e0e0', lineHeight: '1.6' }}>{q.answer}</p>
                </div>
                {q.evaluation && (
                  <div style={{ padding: '1rem', background: 'rgba(0, 0, 0, 0.4)', borderRadius: '8px' }}>
                    <strong style={{ color: '#4caf50', display: 'block', marginBottom: '0.5rem' }}>AI Feedback:</strong>
                    <div style={{ color: '#e0e0e0', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                      {q.evaluation.feedback}
                      <br /><br />
                      <strong style={{ color: '#4caf50' }}>Score: {q.evaluation.score}/10</strong>
                      <br /><br />
                      <strong>Ideal Answer:</strong>
                      <br />
                      {q.evaluation.ideal_answer}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const currentQ = interview.questions[interview.current_question_index];

  return (
    <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="navbar" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="logo-container">
          <div className="logo-icon">AI</div>
          <span className="logo-text">Session Active</span>
        </div>
        <div style={{ color: '#a0a0b0' }}>
          Question {interview.current_question_index + 1} of {interview.questions.length}
        </div>
      </nav>

      <main style={{ flex: 1, padding: '2rem', display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div className="glass-panel" style={{ padding: '2rem', borderTop: '4px solid #8a2be2' }}>
            <div style={{ color: '#8a2be2', fontWeight: 'bold', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.9rem' }}>
              {currentQ.topic || 'General'} Question
            </div>
            <h2 style={{ color: '#fff', lineHeight: '1.5', fontSize: '1.5rem' }}>
              {currentQ.question}
            </h2>
          </div>

          {!feedback ? (
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <form onSubmit={handleSubmitAnswer}>
                <label style={{ display: 'block', marginBottom: '1rem', color: '#e0e0e0', fontWeight: '500' }}>Your Response</label>
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  style={{ 
                    width: '100%', minHeight: '200px', padding: '1rem', 
                    borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)', 
                    background: 'rgba(0, 0, 0, 0.3)', color: 'white', 
                    fontSize: '1rem', resize: 'vertical', lineHeight: '1.6',
                    fontFamily: 'inherit', boxSizing: 'border-box'
                  }}
                  disabled={isSubmitting}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                  <button type="submit" disabled={isSubmitting || !answer.trim()} className="pulse-animation">
                    {isSubmitting ? 'Evaluating...' : 'Submit Answer'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '2rem', borderTop: '4px solid #4caf50' }}>
              <h3 style={{ color: '#4caf50', marginBottom: '1rem' }}>AI Evaluation</h3>
              <div style={{ 
                background: 'rgba(0,0,0,0.2)', padding: '1.5rem', 
                borderRadius: '8px', color: '#e0e0e0', whiteSpace: 'pre-wrap', 
                lineHeight: '1.7', marginBottom: '2rem'
              }}>
                {feedback.feedback}
                <br /><br />
                <strong style={{ color: '#4caf50' }}>Score: {feedback.score}/10</strong>
                <br /><br />
                <strong>Ideal Answer:</strong>
                <br />
                {feedback.ideal_answer}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={handleNextQuestion} className="pulse-animation" style={{ background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)' }}>
                  {interview.status === 'completed' ? 'Finish Interview' : 'Next Question'}
                </button>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default Interview;
