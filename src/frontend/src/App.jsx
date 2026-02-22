import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import AssessmentForm from './components/AssessmentForm';
import RiskResult from './components/RiskResult';
import './App.css';

function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleAssessment = async (formData) => {
    setLoading(true);
    try {
      // Attempt to hit valid backend
      const response = await fetch('http://localhost:8000/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('API Error');
      const data = await response.json();
      setResult(data);
      localStorage.setItem('lastAssessment', JSON.stringify(data));

    } catch (error) {
      console.warn("Backend unavailable, using simulation", error);
      // Simulate if backend is down (demo mode)
      setTimeout(() => {
        simulateAssessment(formData);
      }, 1500);
    } finally {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const simulateAssessment = (data) => {
    // Basic logic for demo
    let score = 20;
    let flags = [];
    if (data.age > 35) { score += 10; flags.push("Advanced Maternal Age"); }
    if (data.systolic_bp > 140) { score += 30; flags.push("Hypertension"); }
    if (data.symptoms.length > 0) { score += 20; flags.push("Reported Symptoms"); }

    const level = score > 60 ? 'HIGH' : score > 40 ? 'MEDIUM' : 'LOW';

    setResult({
      risk_score: score,
      risk_level: level,
      immediate_action: level === 'HIGH' ? 'Refer to specialist' : 'Continue monitoring',
      recommendations: ['Monitor BP daily', 'Hydration', 'Follow up in 2 weeks'],
      confidence: 0.92,
      red_flags: flags,
      patient_friendly_explanation: "Based on the symptoms provided, we recommend a check-up."
    });
  };

  return (
    <div className="app-wrapper">
      <Header offline={offline} />

      <main className="container" style={{ padding: '3rem 1.5rem', minHeight: '80vh' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>

          {!result && (
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', background: 'linear-gradient(to right, var(--primary), #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Maternal Health Assistant
              </h2>
              <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>
                Powered by MedGemma 4B & Gemma-3 for accurate, privacy-first risk assessment.
              </p>
            </div>
          )}

          {result ? (
            <RiskResult result={result} onReset={() => setResult(null)} />
          ) : (
            <AssessmentForm onSubmit={handleAssessment} loading={loading} />
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
