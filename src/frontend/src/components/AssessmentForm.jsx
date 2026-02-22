import React, { useState } from 'react';

const AssessmentForm = ({ onSubmit, loading }) => {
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

    const symptomsList = [
        'Severe headache', 'Vision changes', 'Chest pain', 'Bleeding',
        'Decreased fetal movement', 'Severe abdominal pain', 'Swelling in hands/face',
        'Nausea/vomiting', 'Fever', 'Dizziness'
    ];

    const historyList = [
        'Preeclampsia', 'Gestational diabetes', 'Preterm birth', 'C-section',
        'Miscarriage', 'Anemia', 'Hypertension', 'Diabetes'
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckbox = (field, item) => {
        setFormData(prev => {
            const list = prev[field];
            if (list.includes(item)) {
                return { ...prev, [field]: list.filter(i => i !== item) };
            } else {
                return { ...prev, [field]: [...list, item] };
            }
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="animate-fade-in" style={{ display: 'grid', gap: '2rem' }}>

            {/* Basic Vitals */}
            <section className="card">
                <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Patient & Vitals</h3>
                <div className="form-grid">
                    <div className="input-group">
                        <label className="input-label">Maternal Age (years)</label>
                        <input
                            type="number" name="age" className="input-field"
                            required min="10" max="60"
                            value={formData.age} onChange={handleChange}
                            placeholder="e.g. 28"
                        />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Gestational Age (weeks)</label>
                        <input
                            type="number" step="0.1" name="gestational_age_weeks" className="input-field"
                            required min="4" max="44"
                            value={formData.gestational_age_weeks} onChange={handleChange}
                            placeholder="e.g. 24.5"
                        />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Parity</label>
                        <input
                            type="number" name="parity" className="input-field"
                            min="0" max="20"
                            value={formData.parity} onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="form-grid">
                    <div className="input-group">
                        <label className="input-label">Blood Pressure (mmHg)</label>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <input
                                type="number" name="systolic_bp" className="input-field"
                                placeholder="Sys" value={formData.systolic_bp} onChange={handleChange}
                            />
                            <span style={{ fontWeight: 'bold', color: 'var(--text-muted)' }}>/</span>
                            <input
                                type="number" name="diastolic_bp" className="input-field"
                                placeholder="Dia" value={formData.diastolic_bp} onChange={handleChange}
                            />
                        </div>
                    </div>
                    <div className="input-group">
                        <label className="input-label">Heart Rate (bpm)</label>
                        <input
                            type="number" name="heart_rate" className="input-field"
                            placeholder="e.g. 80" value={formData.heart_rate} onChange={handleChange}
                        />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Fetal Movement</label>
                        <select
                            name="fetal_movement" className="input-field"
                            value={formData.fetal_movement} onChange={handleChange}
                        >
                            <option value="normal">Normal / Active</option>
                            <option value="decreased">Decreased</option>
                            <option value="absent">Absent / Not felt</option>
                            <option value="unknown">Unknown</option>
                        </select>
                    </div>
                </div>
            </section>

            {/* Symptoms */}
            <section className="card">
                <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Current Symptoms</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                    {symptomsList.map(sym => (
                        <div
                            key={sym}
                            className={`checkbox-card ${formData.symptoms.includes(sym) ? 'checked' : ''}`}
                            onClick={() => handleCheckbox('symptoms', sym)}
                        >
                            <input
                                type="checkbox"
                                checked={formData.symptoms.includes(sym)}
                                readOnly
                            />
                            <span>{sym}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* History */}
            <section className="card">
                <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Medical History</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                    {historyList.map(item => (
                        <div
                            key={item}
                            className={`checkbox-card ${formData.medical_history.includes(item) ? 'checked' : ''}`}
                            onClick={() => handleCheckbox('medical_history', item)}
                        >
                            <input
                                type="checkbox"
                                checked={formData.medical_history.includes(item)}
                                readOnly
                            />
                            <span>{item}</span>
                        </div>
                    ))}
                </div>
            </section>

            <div style={{ display: 'flex', justifyContent: 'center', margin: '2rem 0' }}>
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                    style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}
                >
                    {loading ? (
                        <>
                            <div style={{
                                width: '20px', height: '20px', border: '3px solid white',
                                borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite'
                            }}></div>
                            Analyzing with MedGemma...
                        </>
                    ) : 'Assess Risk'}
                </button>
            </div>

            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
        </form>
    );
};

export default AssessmentForm;
