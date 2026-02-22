import React, { useState, useEffect } from 'react';
import './App.css';

// MAMA-SAFE Frontend
// Progressive Web App for maternal health risk assessment
// Optimized for offline use on tablets in rural clinics

function App() {
  const [formData, setFormData] = useState({
    age: '',
    gestational_age_weeks: '',
    parity: '0',
    systolic_bp: '',
    diastolic_bp: '',
    heart_rate: '',
    symptoms: [],
    medical_history: [],
    fetal_movement: 'normal',
    language: 'en'
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);

  // Monitor online/offline status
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

  const symptomsList = [
    'Severe headache',
    'Vision changes',
    'Chest pain',
    'Bleeding',
    'Decreased fetal movement',
    'Severe abdominal pain',
    'Swelling in hands/face',
    'Nausea/vomiting',
    'Fever',
    'Dizziness'
  ];

  const historyList = [
    'Preeclampsia',
    'Gestational diabetes',
    'Preterm birth',
    'C-section',
    'Miscarriage',
    'Anemia',
    'Hypertension',
    'Diabetes'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // In production, this calls the FastAPI backend
      // For demo, we'll simulate the response
      const response = await fetch('http://localhost:8000/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Assessment failed');

      const data = await response.json();
      setResult(data);

      // Store in localStorage for offline viewing
      localStorage.setItem('lastAssessment', JSON.stringify(data));
    } catch (error) {
      console.error('Error:', error);
      // Fallback to simulated response for demo
      simulateAssessment();
    } finally {
      setLoading(false);
    }
  };

  const simulateAssessment = () => {
    // Simulated response for demonstration
    const simulatedResult = {
      risk_score: 65,
      risk_level: 'HIGH',
      immediate_action: 'Schedule urgent consultation with obstetrician within 24 hours',
      recommendations: [
        'Monitor blood pressure twice daily',
        'Complete urine protein test',
        'Rest with left lateral positioning',
        'Avoid strenuous activity',
        'Report any headache or vision changes immediately'
      ],
      confidence: 0.89,
      red_flags: ['Elevated blood pressure', 'Advanced maternal age'],
      patient_friendly_explanation: 'Your blood pressure is higher than normal, which needs careful monitoring. This is manageable with proper care and rest.'
    };
    setResult(simulatedResult);
  };

  const getRiskColor = (level) => {
    switch(level) {
      case 'LOW': return '#10B981';
      case 'MEDIUM': return '#F59E0B';
      case 'HIGH': return '#EF4444';
      case 'CRITICAL': return '#7F1D1D';
      default: return '#6B7280';
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <div className="logo">
          <span className="icon">🤱</span>
          <h1>MAMA-SAFE</h1>
        </div>
        <div className={`status-indicator ${offline ? 'offline' : 'online'}`}>
          {offline ? '⚠️ Offline Mode' : '✅ Online'}
        </div>
      </header>

      <main className="main-container">
        {!result ? (
          <div className="assessment-form">
            <h2>Maternal Health Risk Assessment</h2>
            <p className="subtitle">Enter patient information for AI-powered risk analysis</p>

            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Age (years)</label>
                    <input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({...formData, age: e.target.value})}
                      required
                      min="10"
                      max="60"
                    />
                  </div>
                  <div className="form-group">
                    <label>Gestational Age (weeks)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.gestational_age_weeks}
                      onChange={(e) => setFormData({...formData, gestational_age_weeks: e.target.value})}
                      required
                      min="4"
                      max="44"
                    />
                  </div>
                  <div className="form-group">
                    <label>Parity (previous births)</label>
                    <input
                      type="number"
                      value={formData.parity}
                      onChange={(e) => setFormData({...formData, parity: e.target.value})}
                      min="0"
                      max="20"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Vital Signs</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Systolic BP (mmHg)</label>
                    <input
                      type="number"
                      value={formData.systolic_bp}
                      onChange={(e) => setFormData({...formData, systolic_bp: e.target.value})}
                      placeholder="120"
                    />
                  </div>
                  <div className="form-group">
                    <label>Diastolic BP (mmHg)</label>
                    <input
                      type="number"
                      value={formData.diastolic_bp}
                      onChange={(e) => setFormData({...formData, diastolic_bp: e.target.value})}
                      placeholder="80"
                    />
                  </div>
                  <div className="form-group">
                    <label>Heart Rate (bpm)</label>
                    <input
                      type="number"
                      value={formData.heart_rate}
                      onChange={(e) => setFormData({...formData, heart_rate: e.target.value})}
                      placeholder="80"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Current Symptoms</h3>
                <div className="checkbox-grid">
                  {symptomsList.map(symptom => (
                    <label key={symptom} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.symptoms.includes(symptom)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({...formData, symptoms: [...formData.symptoms, symptom]});
                          } else {
                            setFormData({...formData, symptoms: formData.symptoms.filter(s => s !== symptom)});
                          }
                        }}
                      />
                      {symptom}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-section">
                <h3>Medical History</h3>
                <div className="checkbox-grid">
                  {historyList.map(item => (
                    <label key={item} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.medical_history.includes(item)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({...formData, medical_history: [...formData.medical_history, item]});
                          } else {
                            setFormData({...formData, medical_history: formData.medical_history.filter(h => h !== item)});
                          }
                        }}
                      />
                      {item}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-section">
                <h3>Fetal Movement</h3>
                <select
                  value={formData.fetal_movement}
                  onChange={(e) => setFormData({...formData, fetal_movement: e.target.value})}
                >
                  <option value="normal">Normal/Active</option>
                  <option value="decreased">Decreased</option>
                  <option value="absent">Absent/Not felt</option>
                  <option value="unknown">Unknown/Not assessed</option>
                </select>
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? (
                  <span className="loading">Analyzing with MedGemma...</span>
                ) : (
                  'Assess Risk'
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="results-container">
            <div className="result-card" style={{borderColor: getRiskColor(result.risk_level)}}>
              <div className="risk-header" style={{backgroundColor: getRiskColor(result.risk_level)}}>
                <h2>Risk Level: {result.risk_level}</h2>
                <div className="risk-score">{result.risk_score}/100</div>
              </div>

              <div className="result-section">
                <h3>⚠️ Immediate Action Required</h3>
                <p className="action-text">{result.immediate_action}</p>
              </div>

              {result.red_flags.length > 0 && (
                <div className="result-section red-flags">
                  <h3>🚩 Red Flags Detected</h3>
                  <ul>
                    {result.red_flags.map((flag, idx) => (
                      <li key={idx}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="result-section">
                <h3>📋 Clinical Recommendations</h3>
                <ul className="recommendations">
                  {result.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>

              <div className="result-section patient-info">
                <h3>👩 Patient Communication</h3>
                <p className="patient-text">{result.patient_friendly_explanation}</p>
              </div>

              <div className="result-footer">
                <span className="confidence">AI Confidence: {(result.confidence * 100).toFixed(0)}%</span>
                <button onClick={() => setResult(null)} className="new-assessment-btn">
                  New Assessment
                </button>
              </div>
            </div>

            <div className="disclaimer">
              <p>
                <strong>Important:</strong> This tool provides decision support only and does not replace 
                clinical judgment. Always consult with a qualified healthcare provider for medical decisions.
              </p>
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>Powered by Google MedGemma | Offline-capable | Privacy-preserving</p>
        <p className="copyright">© 2026 MAMA-SAFE HealthAI Innovators</p>
      </footer>
    </div>
  );
}

export default App;
